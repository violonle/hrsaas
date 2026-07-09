import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SalaryService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, month?: string) {
    return this.prisma.salaryRecord.findMany({
      where: {
        employee: {
          tenantId,
          deleted: 0,
        },
        deleted: 0,
        ...(month && { month }),
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
      orderBy: [{ month: 'desc' }, { createTime: 'desc' }],
    });
  }

  async findByEmployee(employeeId: string) {
    return this.prisma.salaryRecord.findMany({
      where: { employeeId, deleted: 0 },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
      orderBy: { month: 'desc' },
    });
  }

  async create(dto: {
    employeeId: string;
    month: string;
    baseSalary: number;
    bonus?: number;
    deductions?: number;
    socialInsurance?: number;
    providentFund?: number;
  }) {
    const base = dto.baseSalary ?? 0;
    const bonus = dto.bonus ?? 0;
    const deductions = dto.deductions ?? 0;
    const socialInsurance = dto.socialInsurance ?? 0;
    const providentFund = dto.providentFund ?? 0;

    const totalSalary = base + bonus - deductions - socialInsurance - providentFund;

    return this.prisma.salaryRecord.create({
      data: {
        employeeId: dto.employeeId,
        month: dto.month,
        baseSalary: base,
        bonus,
        deductions,
        socialInsurance,
        providentFund,
        totalSalary,
        status: 'DRAFT',
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async confirm(id: string) {
    return this.prisma.salaryRecord.update({
      where: { id },
      data: {
        status: 'CONFIRMED',
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async getAdjustmentLog(employeeId: string) {
    return this.prisma.salaryAdjustmentLog.findMany({
      where: { employeeId },
      orderBy: { createTime: 'desc' },
    });
  }
}
