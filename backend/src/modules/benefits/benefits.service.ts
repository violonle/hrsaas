import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BenefitsService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== SOCIAL INSURANCE ====================

  async findInsurance(tenantId: string, month?: string) {
    return this.prisma.socialInsuranceRecord.findMany({
      where: {
        deleted: 0,
        employee: { tenantId, deleted: 0 },
        ...(month && { month }),
      },
      include: { employee: { select: { id: true, name: true, employeeNo: true } } },
      orderBy: [{ month: 'desc' }, { createTime: 'desc' }],
    });
  }

  async findInsuranceByEmployee(employeeId: string) {
    return this.prisma.socialInsuranceRecord.findMany({
      where: { employeeId, deleted: 0 },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { month: 'desc' },
    });
  }

  async createOrUpdateInsurance(dto: any) {
    const employee = await this.prisma.employee.findFirst({
      where: { id: dto.employeeId, deleted: 0 },
    });
    if (!employee) throw new NotFoundException(`Employee not found: ${dto.employeeId}`);

    const data: Prisma.SocialInsuranceRecordCreateInput = {
      employee: { connect: { id: dto.employeeId } },
      month: dto.month,
      pensionBase: dto.pensionBase ?? 0,
      housingFundBase: dto.housingFundBase ?? 0,
      pensionPersonal: dto.pensionPersonal ?? Math.round((dto.pensionBase ?? 0) * 0.08),
      medicalPersonal: dto.medicalPersonal ?? Math.round((dto.pensionBase ?? 0) * 0.02),
      unemploymentPersonal: dto.unemploymentPersonal ?? Math.round((dto.pensionBase ?? 0) * 0.005),
      housingFundPersonal: dto.housingFundPersonal ?? Math.round((dto.housingFundBase ?? 0) * 0.07),
      housingFundCompany: dto.housingFundCompany ?? Math.round((dto.housingFundBase ?? 0) * 0.12),
      pensionCompany: dto.pensionCompany ?? Math.round((dto.pensionBase ?? 0) * 0.16),
      medicalCompany: dto.medicalCompany ?? Math.round((dto.pensionBase ?? 0) * 0.08),
      unemploymentCompany: dto.unemploymentCompany ?? Math.round((dto.pensionBase ?? 0) * 0.005),
      injuryCompany: dto.injuryCompany ?? Math.round((dto.pensionBase ?? 0) * 0.008),
      maternityCompany: dto.maternityCompany ?? Math.round((dto.pensionBase ?? 0) * 0.005),
      status: dto.status ?? 'DRAFT',
      remark: dto.remark,
    };

    const existing = await this.prisma.socialInsuranceRecord.findFirst({
      where: { employeeId: dto.employeeId, month: dto.month, deleted: 0 },
    });

    if (existing) {
      return this.prisma.socialInsuranceRecord.update({ where: { id: existing.id }, data });
    }
    return this.prisma.socialInsuranceRecord.create({ data });
  }

  async confirmInsurance(id: string) {
    return this.prisma.socialInsuranceRecord.update({
      where: { id },
      data: { status: 'CONFIRMED' },
    });
  }

  // ==================== WELFARE ====================

  async findWelfare(tenantId: string, employeeId?: string) {
    return this.prisma.welfareRecord.findMany({
      where: {
        deleted: 0,
        ...(employeeId && { employeeId }),
        employee: { tenantId, deleted: 0 },
      },
      include: { employee: { select: { id: true, name: true, employeeNo: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async createWelfare(dto: any) {
    return this.prisma.welfareRecord.create({
      data: {
        employee: { connect: { id: dto.employeeId } },
        type: dto.type,
        name: dto.name,
        amount: dto.amount,
        date: new Date(dto.date),
        description: dto.description,
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async deleteWelfare(id: string) {
    return this.prisma.welfareRecord.update({ where: { id }, data: { deleted: 1 } });
  }
}
