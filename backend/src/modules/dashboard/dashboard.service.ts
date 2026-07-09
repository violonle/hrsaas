import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 人员规模概况 - 汇总各维度员工人数统计
   */
  async getHeadcountSummary(tenantId: string) {
    const [total, active, probation, terminated] = await Promise.all([
      this.prisma.employee.count({
        where: { tenantId, deleted: 0 },
      }),
      this.prisma.employee.count({
        where: { tenantId, deleted: 0, status: 'ACTIVE' },
      }),
      this.prisma.employee.count({
        where: { tenantId, deleted: 0, status: 'PROBATION' },
      }),
      this.prisma.employee.count({
        where: { tenantId, deleted: 0, status: 'TERMINATED' },
      }),
    ]);

    return { total, active, probation, terminated };
  }

  /**
   * 部门人员分布
   */
  async getHeadcountByDepartment(tenantId: string) {
    const departments = await this.prisma.orgDepartment.findMany({
      where: { tenantId, deleted: 0, status: 1 },
      select: {
        id: true,
        departmentName: true,
        _count: {
          select: {
            employees: {
              where: { deleted: 0, status: { not: 'TERMINATED' } },
            },
          },
        },
      },
      orderBy: { sort: 'asc' },
    });

    return departments.map((d) => ({
      departmentId: d.id,
      departmentName: d.departmentName,
      count: d._count.employees,
    }));
  }

  /**
   * 人员流动分析 - 过去12个月的入职/离职人数
   */
  async getTurnoverAnalysis(tenantId: string) {
    const months: { month: string; entry: number; exit: number }[] = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextDate = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      const [entry, exit] = await Promise.all([
        this.prisma.employeeStatusHistory.count({
          where: {
            actionType: 'ENTRY',
            changeDate: { gte: date, lt: nextDate },
            employee: { tenantId },
          },
        }),
        this.prisma.employeeStatusHistory.count({
          where: {
            actionType: 'LEAVE',
            changeDate: { gte: date, lt: nextDate },
            employee: { tenantId },
          },
        }),
      ]);

      months.push({ month: monthStr, entry, exit });
    }

    return months;
  }

  /**
   * 招聘漏斗分析
   */
  async getRecruitmentFunnel(tenantId: string) {
    const stages = ['NEW', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];
    const counts = await Promise.all(
      stages.map((stage) =>
        this.prisma.candidate.count({
          where: {
            deleted: 0,
            stage,
            job: { department: { tenantId, deleted: 0 } },
          },
        }),
      ),
    );

    return stages.map((stage, i) => ({ stage, count: counts[i] }));
  }

  /**
   * 招聘需求统计
   */
  async getOpenJobStats(tenantId: string) {
    const [open, closed, filled] = await Promise.all([
      this.prisma.recruitmentJob.count({
        where: { deleted: 0, status: 'OPEN', department: { tenantId, deleted: 0 } },
      }),
      this.prisma.recruitmentJob.count({
        where: { deleted: 0, status: 'CLOSED', department: { tenantId, deleted: 0 } },
      }),
      this.prisma.recruitmentJob.count({
        where: { deleted: 0, status: 'FULFILLED', department: { tenantId, deleted: 0 } },
      }),
    ]);
    return { open, closed, filled };
  }

  /**
   * 人力成本分析 - 过去6个月薪资总额
   */
  async getSalaryCostAnalysis(tenantId: string) {
    const months: { month: string; totalCost: number }[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      const result = await this.prisma.salaryRecord.aggregate({
        where: {
          month: monthStr,
          deleted: 0,
          employee: { tenantId, deleted: 0 },
        },
        _sum: { totalSalary: true },
      });

      months.push({
        month: monthStr,
        totalCost: Number(result._sum.totalSalary ?? 0),
      });
    }

    return months;
  }

  /**
   * 本月平均薪资
   */
  async getAverageSalary(tenantId: string) {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const result = await this.prisma.salaryRecord.aggregate({
      where: {
        month: currentMonth,
        deleted: 0,
        employee: { tenantId, deleted: 0 },
      },
      _avg: { totalSalary: true },
      _sum: { totalSalary: true },
      _count: true,
    });

    return {
      month: currentMonth,
      averageSalary: Number(result._avg.totalSalary ?? 0),
      totalCost: Number(result._sum.totalSalary ?? 0),
      recordCount: result._count,
    };
  }

  /**
   * 绩效分布分析
   */
  async getPerformanceDistribution(tenantId: string) {
    const results: Record<string, number> = { S: 0, A: 0, B: 0, C: 0, D: 0 };

    const records = await this.prisma.performanceRecord.groupBy({
      by: ['result'],
      where: {
        deleted: 0,
        result: { not: null },
        employee: { tenantId, deleted: 0 },
      },
      _count: { result: true },
    });

    records.forEach((r) => {
      if (r.result && r.result in results) {
        results[r.result] = r._count.result;
      }
    });

    return Object.entries(results).map(([grade, count]) => ({ grade, count }));
  }

  /**
   * 合同到期预警
   */
  async getContractExpiringAlert(tenantId: string) {
    const now = new Date();
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const in90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const [within30, within90] = await Promise.all([
      this.prisma.employeeContract.count({
        where: {
          deleted: 0,
          status: 'ACTIVE',
          endDate: { gte: now, lte: in30Days },
          employee: { tenantId, deleted: 0 },
        },
      }),
      this.prisma.employeeContract.count({
        where: {
          deleted: 0,
          status: 'ACTIVE',
          endDate: { gte: now, lte: in90Days },
          employee: { tenantId, deleted: 0 },
        },
      }),
    ]);

    return { within30Days: within30, within90Days: within90 };
  }

  /**
   * 汇总获取所有数据驾驶舱核心指标
   */
  async getAllMetrics(tenantId: string) {
    const [
      headcount,
      byDepartment,
      turnover,
      recruitmentFunnel,
      openJobs,
      salaryCost,
      averageSalary,
      performanceDist,
      contractAlert,
    ] = await Promise.all([
      this.getHeadcountSummary(tenantId),
      this.getHeadcountByDepartment(tenantId),
      this.getTurnoverAnalysis(tenantId),
      this.getRecruitmentFunnel(tenantId),
      this.getOpenJobStats(tenantId),
      this.getSalaryCostAnalysis(tenantId),
      this.getAverageSalary(tenantId),
      this.getPerformanceDistribution(tenantId),
      this.getContractExpiringAlert(tenantId),
    ]);

    return {
      headcount,
      byDepartment,
      turnover,
      recruitment: { funnel: recruitmentFunnel, openJobs },
      salary: { monthlyCost: salaryCost, current: averageSalary },
      performance: performanceDist,
      contractAlert,
    };
  }
}
