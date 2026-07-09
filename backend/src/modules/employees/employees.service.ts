import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEmployeeDto, UpdateEmployeeDto, QueryEmployeeDto } from './dto/employee.dto';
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

  async create(tenantId: string, dto: CreateEmployeeDto, operatorId?: string): Promise<Employee> {
    // Generate next employee number (format: EMP-YYYYMMDD-XXXX)
    const today = new Date();
    const prefix = `EMP-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}-`;
    const count = await this.prisma.employee.count({ where: { tenantId } });
    const employeeNo = `${prefix}${String(count + 1).padStart(4, '0')}`;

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
        ...(dto.departmentId !== undefined && { departmentId: dto.departmentId }),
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
}
