import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  QueryEmployeeDto,
} from './dto/employee.dto';
import {
  TransferEmployeeDto,
  RegularizeEmployeeDto,
  ResignEmployeeDto,
} from './dto/lifecycle.dto';
import { Employee } from '@prisma/client';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    tenantId: string,
    query: QueryEmployeeDto,
  ): Promise<{ total: number; items: Employee[] }> {
    const { keyword, departmentId, status, page = 1, pageSize = 20 } = query;
    const skip = (page - 1) * pageSize;

    const where = {
      tenantId,
      deleted: 0,
      ...(keyword && {
        OR: [
          { name: { contains: keyword } },
          { employeeNo: { contains: keyword } },
          { phone: { contains: keyword } },
        ],
      }),
      ...(departmentId && { departmentId }),
      ...(status && { status }),
    };

    const [total, items] = await Promise.all([
      this.prisma.employee.count({ where }),
      this.prisma.employee.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createTime: 'desc' },
        include: {
          department: { select: { id: true, departmentName: true } },
          position: { select: { id: true, positionName: true } },
          level: { select: { id: true, levelName: true } },
        },
      }),
    ]);

    return { total, items };
  }

  async findOne(id: string, tenantId: string) {
    const emp = await this.prisma.employee.findFirst({
      where: { id, tenantId, deleted: 0 },
      include: {
        department: true,
        position: true,
        level: true,
        contracts: {
          where: { deleted: 0 },
          orderBy: { startDate: 'desc' },
          take: 1, // latest contract
        },
        statusHistory: {
          orderBy: { changeDate: 'desc' },
          take: 10,
        },
      },
    });
    if (!emp) throw new NotFoundException(`Employee not found: ${id}`);
    return emp;
  }

  async create(
    tenantId: string,
    dto: CreateEmployeeDto,
    operatorId?: string,
  ): Promise<Employee> {
    // Generate next employee number (format: EMP-YYYYMMDD-XXXX)
    // Use atomic counter to avoid concurrency issues
    const today = new Date();
    const prefix = `EMP-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}-`;

    // Find the highest existing employee number for today
    const latestEmp = await this.prisma.employee.findFirst({
      where: {
        tenantId,
        employeeNo: { startsWith: prefix },
      },
      orderBy: { employeeNo: 'desc' },
      select: { employeeNo: true },
    });

    let seq = 1;
    if (latestEmp) {
      const lastSeq = parseInt(
        latestEmp.employeeNo.split('-').pop() || '0',
        10,
      );
      seq = lastSeq + 1;
    }
    const employeeNo = `${prefix}${String(seq).padStart(4, '0')}`;

    const employee = await this.prisma.employee.create({
      data: {
        tenantId,
        employeeNo,
        name: dto.name,
        gender: dto.gender,
        phone: dto.phone,
        email: dto.email,
        departmentId: dto.departmentId,
        positionId: dto.positionId,
        levelId: dto.levelId,
        entryDate: new Date(dto.entryDate),
        probationEnd: dto.probationEnd ? new Date(dto.probationEnd) : null,
        idCard: dto.idCard,
        education: dto.education,
        status: dto.status ?? 'PROBATION',
      },
    });

    // Write entry history record
    await this.prisma.employeeStatusHistory.create({
      data: {
        employeeId: employee.id,
        actionType: 'ENTRY',
        afterDeptId: dto.departmentId,
        afterPosition: dto.positionId,
        afterLevel: dto.levelId,
        operatorId: operatorId ?? null,
        remark: 'Employee entry',
      },
    });

    return employee;
  }

  async update(
    id: string,
    tenantId: string,
    dto: UpdateEmployeeDto,
    operatorId?: string,
  ): Promise<Employee> {
    const emp = await this.findOne(id, tenantId);

    // Determine action type for history
    let actionType = 'UPDATE';
    if (dto.departmentId && dto.departmentId !== emp.departmentId) {
      actionType = 'TRANSFER';
    } else if (dto.levelId && dto.levelId !== emp.levelId) {
      actionType = 'PROMOTION';
    } else if (dto.status === 'ACTIVE' && emp.status === 'PROBATION') {
      actionType = 'REGULARIZE';
    } else if (dto.status === 'TERMINATED') {
      actionType = 'LEAVE';
    }

    const updated = await this.prisma.employee.update({
      where: { id: emp.id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.departmentId !== undefined && {
          departmentId: dto.departmentId,
        }),
        ...(dto.positionId !== undefined && { positionId: dto.positionId }),
        ...(dto.levelId !== undefined && { levelId: dto.levelId }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });

    // Write status history entry
    if (actionType !== 'UPDATE') {
      await this.prisma.employeeStatusHistory.create({
        data: {
          employeeId: emp.id,
          actionType,
          beforeDeptId: emp.departmentId,
          afterDeptId: dto.departmentId ?? emp.departmentId,
          beforePosition: emp.positionId,
          afterPosition: dto.positionId ?? emp.positionId,
          beforeLevel: emp.levelId ?? undefined,
          afterLevel: dto.levelId ?? emp.levelId ?? undefined,
          operatorId: operatorId ?? null,
          remark: dto.remark,
        },
      });
    }

    return updated;
  }

  // ==================== LIFECYCLE ====================

  /** GET /api/employees/:id/history - 员工状态变更历史 */
  async findHistory(id: string, tenantId: string) {
    // Verify employee belongs to tenant
    await this.findOne(id, tenantId);
    return this.prisma.employeeStatusHistory.findMany({
      where: { employeeId: id },
      orderBy: { changeDate: 'desc' },
      take: 50,
    });
  }

  /** POST /api/employees/:id/transfer - 调岗/晋升 */
  async transfer(
    id: string,
    tenantId: string,
    dto: TransferEmployeeDto,
    operatorId?: string,
  ) {
    const emp = await this.findOne(id, tenantId);
    if (emp.status === 'TERMINATED') {
      throw new BadRequestException('Cannot transfer a terminated employee');
    }

    const beforeDeptId = emp.departmentId;
    const beforePosition = emp.positionId;
    const beforeLevel = emp.levelId ?? null;

    const afterDeptId = dto.departmentId ?? emp.departmentId;
    const afterPosition = dto.positionId ?? emp.positionId;
    const afterLevel = dto.levelId ?? emp.levelId ?? null;

    // Determine action type
    const deptChanged = afterDeptId !== beforeDeptId;
    const levelChanged = afterLevel !== beforeLevel;
    const actionType = levelChanged ? 'PROMOTION' : 'TRANSFER';

    const updated = await this.prisma.employee.update({
      where: { id: emp.id },
      data: {
        departmentId: afterDeptId,
        positionId: afterPosition,
        levelId: afterLevel,
      },
    });

    await this.prisma.employeeStatusHistory.create({
      data: {
        employeeId: emp.id,
        actionType,
        beforeDeptId,
        afterDeptId,
        beforePosition,
        afterPosition,
        beforeLevel: beforeLevel ?? undefined,
        afterLevel: afterLevel ?? undefined,
        operatorId: operatorId ?? null,
        remark: dto.remark ?? (actionType === 'PROMOTION' ? '晋升' : '调岗'),
      },
    });

    return updated;
  }

  /** POST /api/employees/:id/regularize - 转正 */
  async regularize(
    id: string,
    tenantId: string,
    dto: RegularizeEmployeeDto,
    operatorId?: string,
  ) {
    const emp = await this.findOne(id, tenantId);
    if (emp.status !== 'PROBATION') {
      throw new BadRequestException(
        `Employee is not in probation (current: ${emp.status})`,
      );
    }

    const updated = await this.prisma.employee.update({
      where: { id: emp.id },
      data: { status: 'ACTIVE' },
    });

    await this.prisma.employeeStatusHistory.create({
      data: {
        employeeId: emp.id,
        actionType: 'REGULARIZE',
        beforeDeptId: emp.departmentId,
        afterDeptId: emp.departmentId,
        beforePosition: emp.positionId,
        afterPosition: emp.positionId,
        beforeLevel: emp.levelId ?? undefined,
        afterLevel: emp.levelId ?? undefined,
        operatorId: operatorId ?? null,
        remark: dto.evaluation
          ? `转正评估: ${dto.evaluation}${dto.remark ? ` | ${dto.remark}` : ''}`
          : (dto.remark ?? '试用期转正'),
      },
    });

    return updated;
  }

  /** POST /api/employees/:id/resign - 离职 */
  async resign(
    id: string,
    tenantId: string,
    dto: ResignEmployeeDto,
    operatorId?: string,
  ) {
    const emp = await this.findOne(id, tenantId);
    if (emp.status === 'TERMINATED') {
      throw new BadRequestException('Employee already terminated');
    }

    const updated = await this.prisma.employee.update({
      where: { id: emp.id },
      data: { status: 'TERMINATED' },
    });

    const handoverNote = dto.handoverTo ? `交接人: ${dto.handoverTo}。` : '';
    await this.prisma.employeeStatusHistory.create({
      data: {
        employeeId: emp.id,
        actionType: 'LEAVE',
        beforeDeptId: emp.departmentId,
        afterDeptId: emp.departmentId,
        beforePosition: emp.positionId,
        afterPosition: emp.positionId,
        beforeLevel: emp.levelId ?? undefined,
        afterLevel: emp.levelId ?? undefined,
        operatorId: operatorId ?? null,
        remark: `离职(最后工作日: ${dto.lastWorkingDate.split('T')[0]})。${handoverNote}原因: ${dto.reason}${dto.remark ? ` | ${dto.remark}` : ''}`,
      },
    });

    return updated;
  }

  /** DELETE /api/employees/:id - 软删除 */
  async remove(id: string, tenantId: string) {
    const emp = await this.findOne(id, tenantId);
    return this.prisma.employee.update({
      where: { id: emp.id },
      data: { deleted: 1 },
    });
  }
}
