import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PerformanceService {
  constructor(private readonly prisma: PrismaService) {}

  async findCycles() {
    return this.prisma.performanceCycle.findMany({
      where: { deleted: 0 },
      include: {
        _count: { select: { records: true } },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async createCycle(dto: {
    name: string;
    cycleType: string;
    startDate: Date | string;
    endDate: Date | string;
  }) {
    return this.prisma.performanceCycle.create({
      data: {
        name: dto.name,
        cycleType: dto.cycleType,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        status: 'IN_PROGRESS',
      },
    });
  }

  async findRecords(cycleId: string, tenantId?: string) {
    return this.prisma.performanceRecord.findMany({
      where: {
        cycleId,
        deleted: 0,
        ...(tenantId && {
          employee: { tenantId, deleted: 0 },
        }),
      },
      include: {
        employee: {
          select: { id: true, name: true, employeeNo: true, tenantId: true },
        },
        cycle: { select: { id: true, name: true } },
      },
      orderBy: { createTime: 'desc' },
    });
  }

  async createRecord(dto: { cycleId: string; employeeId: string }) {
    return this.prisma.performanceRecord.create({
      data: {
        cycleId: dto.cycleId,
        employeeId: dto.employeeId,
        status: 'PENDING',
      },
      include: {
        employee: { select: { id: true, name: true } },
        cycle: { select: { id: true, name: true } },
      },
    });
  }

  async submitSelfEval(id: string, score: number, comment?: string) {
    return this.prisma.performanceRecord.update({
      where: { id },
      data: {
        selfScore: score,
        selfComment: comment,
        status: 'SELF_EVAL',
      },
    });
  }

  async submitManagerEval(id: string, score: number, comment?: string) {
    return this.prisma.performanceRecord.update({
      where: { id },
      data: {
        managerScore: score,
        managerComment: comment,
        status: 'MANAGER_EVAL',
      },
    });
  }

  async finalize(id: string, score: number, result: string) {
    return this.prisma.performanceRecord.update({
      where: { id },
      data: {
        finalScore: score,
        result: result,
        status: 'COMPLETED',
      },
      include: {
        employee: { select: { id: true, name: true } },
        cycle: { select: { id: true, name: true } },
      },
    });
  }
}
