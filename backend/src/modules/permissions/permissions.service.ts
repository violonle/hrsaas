import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Returns the full permission tree (MENU/BUTTON hierarchy) */
  async getPermissionTree() {
    const all = await this.prisma.sysPermission.findMany({
      where: { deleted: 0, status: 1 },
      orderBy: [{ sort: 'asc' }],
    });

    return this.buildTree(all);
  }

  private buildTree(items: any[], parentId: string | null = null): any[] {
    return items
      .filter((i) => i.parentId === parentId)
      .map((i) => ({ ...i, children: this.buildTree(items, i.id) }));
  }

  async getRoles() {
    return this.prisma.sysRole.findMany({
      where: { deleted: 0 },
      include: {
        permissions: {
          include: { permission: { select: { id: true, name: true, permissionCode: true } } },
        },
      },
    });
  }

  async createRole(roleName: string, roleCode: string, permissionIds?: string[]) {
    return this.prisma.sysRole.create({
      data: {
        roleName,
        roleCode,
        ...(permissionIds && permissionIds.length > 0 && {
          permissions: {
            create: permissionIds.map((permissionId) => ({ permissionId })),
          },
        }),
      },
    });
  }

  async updateRolePermissions(roleId: string, permissionIds: string[]) {
    await this.prisma.sysRolePermission.deleteMany({ where: { roleId } });
    await this.prisma.sysRolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
    });
    return { success: true };
  }
}
