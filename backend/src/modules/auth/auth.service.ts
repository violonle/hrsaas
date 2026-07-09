import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: LoginDto): Promise<{ accessToken: string; user: Record<string, unknown> }> {
    // 1. Find user (only active, non-deleted)
    const user = await this.prisma.sysUser.findFirst({
      where: { username: dto.username, deleted: 0, status: 1 },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // 2. Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // 3. Build roles and permissions arrays
    const roles = user.roles.map((ur) => ur.role.roleCode);
    const permissions = [
      ...new Set(
        user.roles.flatMap((ur) =>
          ur.role.permissions.map((rp) => rp.permission.permissionCode),
        ),
      ),
    ];

    // 4. Build JWT payload
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      tenantId: user.tenantId,
      roles,
      permissions,
    };

    // 5. Sign token
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        tenantId: user.tenantId,
        roles,
        permissions,
      },
    };
  }

  async getProfile(userId: string): Promise<Record<string, unknown>> {
    const user = await this.prisma.sysUser.findUnique({
      where: { id: userId },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            employeeNo: true,
            departmentId: true,
          },
        },
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const roles = user.roles.map((ur) => ur.role.roleCode);
    const permissions = [
      ...new Set(
        user.roles.flatMap((ur) =>
          ur.role.permissions.map((rp) => rp.permission.permissionCode),
        ),
      ),
    ];

    return {
      id: user.id,
      username: user.username,
      tenantId: user.tenantId,
      employee: user.employee,
      roles,
      permissions,
    };
  }
}
