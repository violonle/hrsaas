import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SalaryService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== CRUD ====================

  async findAll(tenantId: string, month?: string) {
    return this.prisma.salaryRecord.findMany({
      where: {
        employee: { tenantId, deleted: 0 },
        deleted: 0,
        ...(month && { month }),
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
      orderBy: [{ month: 'desc' }, { createTime: 'desc' }],
    });
  }

  async findOne(id: string) {
    const record = await this.prisma.salaryRecord.findFirst({
      where: { id, deleted: 0 },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            employeeNo: true,
            departmentId: true,
          },
        },
      },
    });
    if (!record) throw new NotFoundException(`Salary record not found: ${id}`);
    return record;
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

  async create(dto: any) {
    const base = dto.baseSalary ?? 0;
    const bonus = dto.bonus ?? 0;
    const deductions = dto.deductions ?? 0;
    const socialInsurance = dto.socialInsurance ?? 0;
    const providentFund = dto.providentFund ?? 0;
    const totalSalary =
      base + bonus - deductions - socialInsurance - providentFund;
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

  async update(id: string, dto: any) {
    const record = await this.findOne(id);
    const base = dto.baseSalary ?? Number(record.baseSalary);
    const bonus = dto.bonus ?? Number(record.bonus);
    const deductions = dto.deductions ?? Number(record.deductions);
    const socialInsurance =
      dto.socialInsurance ?? Number(record.socialInsurance);
    const providentFund = dto.providentFund ?? Number(record.providentFund);
    const totalSalary =
      base + bonus - deductions - socialInsurance - providentFund;
    return this.prisma.salaryRecord.update({
      where: { id },
      data: {
        baseSalary: base,
        bonus,
        deductions,
        socialInsurance,
        providentFund,
        totalSalary,
      },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.salaryRecord.update({
      where: { id },
      data: { deleted: 1 },
    });
  }

  // ==================== STATUS TRANSITIONS ====================

  async confirm(id: string) {
    return this.prisma.salaryRecord.update({
      where: { id },
      data: { status: 'CONFIRMED' },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  async markAsPaid(id: string) {
    return this.prisma.salaryRecord.update({
      where: { id },
      data: { status: 'PAID' },
      include: {
        employee: { select: { id: true, name: true, employeeNo: true } },
      },
    });
  }

  // ==================== CONFIG ====================

  async findConfig(tenantId: string) {
    let config = await this.prisma.salaryConfig.findFirst({
      where: { tenantId, status: 1 },
    });
    if (!config) {
      // Create default config if none exists
      config = await this.prisma.salaryConfig.create({
        data: { tenantId, name: '默认薪资方案' },
      });
    }
    return config;
  }

  async updateConfig(id: string, dto: any) {
    return this.prisma.salaryConfig.update({ where: { id }, data: dto });
  }

  // ==================== CALCULATION ====================

  async calculate(employeeId: string, month: string, tenantId: string) {
    // Verify employee
    const employee = await this.prisma.employee.findFirst({
      where: { id: employeeId, tenantId, deleted: 0 },
    });
    if (!employee)
      throw new NotFoundException(`Employee not found: ${employeeId}`);

    // Get config
    const config = await this.findConfig(tenantId);

    // Get attendance for the month
    const [year, mon] = month.split('-').map(Number);
    const startDate = new Date(year, mon - 1, 1);
    const endDate = new Date(year, mon, 0, 23, 59, 59);

    const attendance = await this.prisma.attendanceRecord.findMany({
      where: { employeeId, date: { gte: startDate, lte: endDate }, deleted: 0 },
    });

    // Calculate deductions
    const lateCount = attendance.filter((a) => a.status === 'LATE').length;
    const absentCount = attendance.filter((a) => a.status === 'ABSENT').length;
    const lateDeduction = lateCount * 100;
    const absentDeduction = absentCount * 200;

    // Get overtime hours
    const overtimes = await this.prisma.overtimeRecord.findMany({
      where: {
        employeeId,
        status: 'APPROVED',
        startDate: { gte: startDate },
        endDate: { lte: endDate },
      },
    });
    const overtimeHours = overtimes.reduce(
      (sum, o) => sum + Number(o.hours),
      0,
    );

    // Base salary from employee's latest salary record or from the employee
    const latestSalary = await this.prisma.salaryRecord.findFirst({
      where: { employeeId, deleted: 0 },
      orderBy: { month: 'desc' },
    });
    let baseSalary = 0;
    if (latestSalary) {
      baseSalary = Number(latestSalary.baseSalary);
    }
    if (baseSalary === 0) {
      // Fallback: base from employee's info (frontend stored it)
      baseSalary = 10000; // default fallback
    }

    const bonus = 0; // No auto-bonus, manual entry
    const socialInsurance = Math.round(
      baseSalary * Number(config.socialSecRate),
    );
    const providentFund = Math.round(
      baseSalary * Number(config.housingFundRate),
    );
    const overtimePay = Math.round(
      overtimeHours * (baseSalary / 21.75 / 8) * Number(config.overtimeRate),
    );
    const deductions = lateDeduction + absentDeduction;
    const tax = Math.max(
      0,
      Math.round(
        (baseSalary +
          bonus +
          overtimePay -
          socialInsurance -
          providentFund -
          Number(config.taxThreshold)) *
          0.1,
      ),
    );
    const totalSalary =
      baseSalary +
      bonus +
      overtimePay -
      deductions -
      socialInsurance -
      providentFund -
      tax;

    // Create or get existing record
    const existing = await this.prisma.salaryRecord.findFirst({
      where: { employeeId, month, deleted: 0 },
    });

    if (existing) {
      return this.prisma.salaryRecord.update({
        where: { id: existing.id },
        data: {
          baseSalary,
          bonus,
          deductions,
          socialInsurance,
          providentFund,
          totalSalary,
        },
        include: {
          employee: { select: { id: true, name: true, employeeNo: true } },
        },
      });
    }
    return this.prisma.salaryRecord.create({
      data: {
        employeeId,
        month,
        baseSalary,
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

  async batchCalculate(tenantId: string, month: string) {
    const employees = await this.prisma.employee.findMany({
      where: { tenantId, deleted: 0, status: { not: 'TERMINATED' } },
    });

    const results = [];
    for (const emp of employees) {
      try {
        const result = await this.calculate(emp.id, month, tenantId);
        results.push(result);
      } catch (e) {
        results.push({ employeeId: emp.id, name: emp.name, error: e.message });
      }
    }
    return results;
  }

  // ==================== PAYSLIP ====================

  async getPayslip(id: string) {
    const record = await this.findOne(id);
    const config = await this.prisma.salaryConfig.findFirst({
      where: { status: 1 },
    });
    const tax = Math.max(
      0,
      Math.round(
        (Number(record.baseSalary) +
          Number(record.bonus) -
          Number(record.socialInsurance) -
          Number(record.providentFund) -
          Number(config?.taxThreshold ?? 5000)) *
          0.1,
      ),
    );

    return {
      ...record,
      taxDeduction: tax,
      netPay: Number(record.totalSalary),
      lateDeduction: Number(record.deductions),
      mealAllowance: 500,
    };
  }

  async getAdjustmentLog(employeeId: string) {
    return this.prisma.salaryAdjustmentLog.findMany({
      where: { employeeId },
      orderBy: { createTime: 'desc' },
    });
  }
}
