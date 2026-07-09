import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { OrgDepartment } from '@prisma/client';

type DeptNode = OrgDepartment & { children?: DeptNode[] };

@Injectable()
export class DepartmentsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get full department tree for a given tenant.
   * Returns a nested tree structure instead of a flat list.
   */
  async getTree(tenantId: string): Promise<DeptNode[]> {
    const all = await this.prisma.orgDepartment.findMany({
      where: { tenantId, deleted: 0 },
      orderBy: [{ sort: 'asc' }, { createTime: 'asc' }],
    });
    return this.buildTree(all);
  }

  /** Build nested tree from flat array */
  private buildTree(items: OrgDepartment[], parentId: string | null = null): DeptNode[] {
    return items
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        ...item,
        children: this.buildTree(items, item.id),
      }));
  }

  async create(tenantId: string, dto: CreateDepartmentDto): Promise<OrgDepartment> {
    // Validate parent exists within the same tenant
    if (dto.parentId) {
      const parent = await this.prisma.orgDepartment.findFirst({
        where: { id: dto.parentId, tenantId, deleted: 0 },
      });
      if (!parent) {
        throw new NotFoundException(`Parent department not found: ${dto.parentId}`);
      }
    }

    return this.prisma.orgDepartment.create({
      data: {
        tenantId,
        departmentName: dto.departmentName,
        parentId: dto.parentId ?? null,
        managerId: dto.managerId ?? null,
        sort: dto.sort ?? 0,
        status: dto.status ?? 1,
      },
    });
  }

  async update(id: string, tenantId: string, dto: UpdateDepartmentDto): Promise<OrgDepartment> {
    const dept = await this.findOneOrThrow(id, tenantId);

    // Prevent self-referencing as parent
    if (dto.parentId === id) {
      throw new BadRequestException('Department cannot be its own parent');
    }

    return this.prisma.orgDepartment.update({
      where: { id: dept.id },
      data: {
        ...(dto.departmentName !== undefined && { departmentName: dto.departmentName }),
        ...(dto.parentId !== undefined && { parentId: dto.parentId }),
        ...(dto.managerId !== undefined && { managerId: dto.managerId }),
        ...(dto.sort !== undefined && { sort: dto.sort }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });
  }

  async remove(id: string, tenantId: string): Promise<void> {
    const dept = await this.findOneOrThrow(id, tenantId);

    // Check if department has children
    const childCount = await this.prisma.orgDepartment.count({
      where: { parentId: dept.id, deleted: 0 },
    });
    if (childCount > 0) {
      throw new BadRequestException('Cannot delete a department that has sub-departments');
    }

    // Check if department has active employees
    const employeeCount = await this.prisma.employee.count({
      where: { departmentId: dept.id, deleted: 0, status: { not: 'TERMINATED' } },
    });
    if (employeeCount > 0) {
      throw new BadRequestException('Cannot delete a department with active employees');
    }

    // Soft delete
    await this.prisma.orgDepartment.update({
      where: { id: dept.id },
      data: { deleted: 1 },
    });
  }

  private async findOneOrThrow(id: string, tenantId: string): Promise<OrgDepartment> {
    const dept = await this.prisma.orgDepartment.findFirst({
      where: { id, tenantId, deleted: 0 },
    });
    if (!dept) {
      throw new NotFoundException(`Department not found: ${id}`);
    }
    return dept;
  }
}
