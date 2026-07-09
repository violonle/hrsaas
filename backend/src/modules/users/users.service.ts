import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async findAll(tenantId: string) {
    return this.prisma.sysUser.findMany({
      where: { tenantId, deleted: 0 },
      select: {
        id: true,
        username: true,
        status: true,
        createTime: true,
        roles: { include: { role: true } },
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async create(tenantId: string, username: string, password: string, roleIds?: string[]) {
    const existing = await this.prisma.sysUser.findFirst({ where: { username, deleted: 0 } });
    if (existing) throw new ConflictException(`Username '${username}' already exists`);

    const saltRounds = this.config.get<number>('BCRYPT_SALT_ROUNDS') ?? 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    return this.prisma.sysUser.create({
      data: {
        tenantId,
        username,
        password: hashedPassword,
        ...(roleIds && roleIds.length > 0 && {
          roles: {
            create: roleIds.map((roleId) => ({ roleId })),
          },
        }),
      },
    });
  }

  async assignRoles(userId: string, roleIds: string[]) {
    const user = await this.prisma.sysUser.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Replace all existing roles
    await this.prisma.sysUserRole.deleteMany({ where: { userId } });
    await this.prisma.sysUserRole.createMany({
      data: roleIds.map((roleId) => ({ userId, roleId })),
    });

    return { success: true };
  }
}
