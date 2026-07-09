import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ContractsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, employeeId?: string) {
    return this.prisma.employeeContract.findMany({
      where: {
        employee: {
          tenantId,
          deleted: 0,
        },
        deleted: 0,
        ...(employeeId && { employeeId }),
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.employeeContract.findFirstOrThrow({
      where: { id, deleted: 0 },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async create(dto: {
    employeeId: string;
    contractType: string;
    startDate: Date | string;
    endDate: Date | string;
    fileUrl?: string;
  }) {
    return this.prisma.employeeContract.create({
      data: {
        employeeId: dto.employeeId,
        contractType: dto.contractType,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        fileUrl: dto.fileUrl,
        status: 'ACTIVE',
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async update(
    id: string,
    dto: Partial<{
      contractType: string;
      startDate: Date | string;
      endDate: Date | string;
      fileUrl: string;
      status: string;
      renewalCount: number;
    }>,
  ) {
    const data: Record<string, any> = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate as string);
    if (dto.endDate) data.endDate = new Date(dto.endDate as string);

    return this.prisma.employeeContract.update({
      where: { id },
      data,
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async getExpiringSoon(tenantId: string, daysAhead = 30) {
    const now = new Date();
    const threshold = new Date();
    threshold.setDate(now.getDate() + daysAhead);

    return this.prisma.employeeContract.findMany({
      where: {
        employee: {
          tenantId,
          deleted: 0,
        },
        deleted: 0,
        status: 'ACTIVE',
        endDate: {
          gte: now,
          lte: threshold,
        },
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
      orderBy: { endDate: 'asc' },
    });
  }
}
