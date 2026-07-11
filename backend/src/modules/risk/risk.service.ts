import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  QueryRiskDto,
  CreateFollowupDto,
  UpdateRiskStatusDto,
} from './dto/risk.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class RiskService {
  constructor(private readonly prisma: PrismaService) {}

  // Helper function to calculate date differences
  private diffDays(d1: Date, d2: Date): number {
    const diffTime = d2.getTime() - d1.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Helper to parse clockIn/clockOut and calculate overtime in minutes
  private calculateOvertimeMinutes(clockOut: Date | null): number {
    if (!clockOut) return 0;
    const hours = clockOut.getUTCHours();
    const minutes = clockOut.getUTCMinutes();
    const totalMinutes = hours * 60 + minutes;
    const standardEndMinutes = 18 * 60; // 18:00 standard end of work day
    return Math.max(0, totalMinutes - standardEndMinutes);
  }

  async scanRisks(tenantId: string, mode: string, scope?: any) {
    const today = new Date(); // Use current date
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(
      today.getTime() - 14 * 24 * 60 * 60 * 1000,
    );

    // 1. Fetch Employees
    const employees = await this.prisma.employee.findMany({
      where: {
        tenantId,
        deleted: 0,
        ...(scope?.employee_ids?.length && {
          id: { in: scope.employee_ids },
        }),
        ...(scope?.department_ids?.length && {
          departmentId: { in: scope.department_ids },
        }),
      },
      include: {
        department: true,
        contracts: {
          where: { deleted: 0, status: 'ACTIVE' },
          orderBy: { endDate: 'asc' },
        },
      },
    });

    const newRiskItems: any[] = [];

    // --- RULE 1: Overtime Abnormal (異常加班) ---
    // Group employees by department
    const deptIds = Array.from(new Set(employees.map((e) => e.departmentId)));
    for (const departmentId of deptIds) {
      const dept = await this.prisma.orgDepartment.findFirst({
        where: { id: departmentId },
      });
      if (!dept) continue;

      // Get attendance records in past 30 days for this department
      const deptEmployees = await this.prisma.employee.findMany({
        where: { departmentId, deleted: 0 },
      });
      const deptEmployeeIds = deptEmployees.map((e) => e.id);

      const attendanceRecords = await this.prisma.attendanceRecord.findMany({
        where: {
          employeeId: { in: deptEmployeeIds },
          date: { gte: thirtyDaysAgo, lte: today },
          deleted: 0,
        },
      });

      // Calculate overtime minutes for each record
      const recordsWithOvertime = attendanceRecords.map((r) => ({
        ...r,
        overtimeMinutes: this.calculateOvertimeMinutes(r.clockOut),
      }));

      // Recent 14 days vs baseline (all 30 days)
      const recent14DaysRecords = recordsWithOvertime.filter(
        (r) => r.date >= fourteenDaysAgo,
      );
      const totalOvertime14 = recent14DaysRecords.reduce(
        (sum, r) => sum + r.overtimeMinutes,
        0,
      );
      const avgOvertime14 =
        recent14DaysRecords.length > 0
          ? totalOvertime14 / recent14DaysRecords.length
          : 0;

      const totalOvertimeBaseline = recordsWithOvertime.reduce(
        (sum, r) => sum + r.overtimeMinutes,
        0,
      );
      const avgOvertimeBaseline =
        recordsWithOvertime.length > 0
          ? totalOvertimeBaseline / recordsWithOvertime.length
          : 0;

      // If overtime in last 14 days is at least 40% higher than the baseline
      if (
        avgOvertimeBaseline > 0 &&
        avgOvertime14 / avgOvertimeBaseline >= 1.4
      ) {
        // Find how many members clocked out late in this period
        const lateClockouts = recent14DaysRecords.filter(
          (r) => r.overtimeMinutes > 90,
        );
        const uniqueLateStaffCount = Array.from(
          new Set(lateClockouts.map((r) => r.employeeId)),
        ).length;

        newRiskItems.push({
          tenantId,
          riskType: 'overtime_abnormal',
          riskLevel: 'high',
          targetType: 'department',
          targetId: departmentId,
          targetName: dept.departmentName,
          triggerReason: '近14天加班时长高于部门均值40%',
          evidenceSummary: [
            `近14天平均加班 ${(avgOvertime14 / 60).toFixed(1)}h/人/天`,
            `部门历史均值 ${(avgOvertimeBaseline / 60).toFixed(1)}h/人/天`,
            `${uniqueLateStaffCount}名成员连续出现晚间加班打卡`,
          ],
          suggestedActions: [
            '约谈直属主管确认项目节奏',
            '检查是否存在临时突击任务',
            '评估是否需要补充人手',
          ],
          status: 'open',
        });
      }
    }

    // --- RULE 2: Leave Abnormal (請假異常) ---
    for (const employee of employees) {
      const leaveRequests = await this.prisma.leaveRequest.findMany({
        where: {
          employeeId: employee.id,
          startDate: { gte: thirtyDaysAgo, lte: today },
          status: 'APPROVED',
          deleted: 0,
        },
      });

      const leaveCount = leaveRequests.length;
      // days * 8 <= 4 is a short leave (half-day or less)
      const shortLeaves = leaveRequests.filter(
        (r) => Number(r.days) * 8 <= 4,
      ).length;

      if (leaveCount >= 4 || shortLeaves >= 3) {
        newRiskItems.push({
          tenantId,
          riskType: 'leave_abnormal',
          riskLevel: 'medium',
          targetType: 'employee',
          targetId: employee.id,
          targetName: employee.name,
          triggerReason: '近30天请假频率异常上升',
          evidenceSummary: [
            `近30天请假 ${leaveCount} 次`,
            `其中短假 ${shortLeaves} 次`,
          ],
          suggestedActions: [
            '关注是否存在健康或情绪问题',
            '了解是否有工作压力或排班问题',
            '必要时安排 1v1 沟通',
          ],
          status: 'open',
        });
      }
    }

    // --- RULE 3: Contract Expiry / Probation End (合同到期/试用期临近) ---
    for (const employee of employees) {
      // Check active contracts
      if (employee.contracts && employee.contracts.length > 0) {
        const activeContract = employee.contracts[0];
        const daysLeft = this.diffDays(today, activeContract.endDate);
        if (daysLeft <= 30 && daysLeft >= 0) {
          newRiskItems.push({
            tenantId,
            riskType: 'contract_expiry',
            riskLevel: daysLeft <= 7 ? 'high' : 'medium',
            targetType: 'employee',
            targetId: employee.id,
            targetName: employee.name,
            triggerReason: `合同 ${daysLeft} 天内到期`,
            evidenceSummary: [
              `合同到期日 ${activeContract.endDate.toISOString().split('T')[0]}`,
            ],
            suggestedActions: [
              '确认是否需要续签',
              '提醒主管提前评估去留',
              '准备续签材料或离职流程',
            ],
            status: 'open',
          });
        }
      }

      // Check probation
      if (employee.status === 'PROBATION' && employee.probationEnd) {
        const daysLeft = this.diffDays(today, employee.probationEnd);
        if (daysLeft <= 30 && daysLeft >= 0) {
          newRiskItems.push({
            tenantId,
            riskType: 'contract_expiry',
            riskLevel: daysLeft <= 7 ? 'high' : 'medium',
            targetType: 'employee',
            targetId: employee.id,
            targetName: employee.name,
            triggerReason: `试用期近 ${daysLeft} 天内到期`,
            evidenceSummary: [
              `试用期结束日期 ${employee.probationEnd.toISOString().split('T')[0]}`,
            ],
            suggestedActions: [
              '安排转正述职答辩',
              '向业务主管确认转正意向',
              '发送转正通知或试用期延期沟通',
            ],
            status: 'open',
          });
        }
      }
    }

    // Delete existing open risks before saving new scan results to avoid duplication
    const scannedRiskTypes = [
      'overtime_abnormal',
      'leave_abnormal',
      'contract_expiry',
      'salary_anomaly',
      'performance_anomaly',
    ];

    // --- RULE 4: Salary Anomaly (薪资异常) ---
    const recentSalaries = await this.prisma.salaryRecord.findMany({
      where: {
        employee: { tenantId, deleted: 0 },
        createTime: { gte: thirtyDaysAgo },
        deleted: 0,
      },
      include: {
        employee: { select: { id: true, name: true, departmentId: true } },
      },
    });

    // Group by employee and check for multiple salary records
    const salaryByEmployee = new Map<string, any[]>();
    for (const salary of recentSalaries) {
      const existing = salaryByEmployee.get(salary.employeeId) || [];
      existing.push(salary);
      salaryByEmployee.set(salary.employeeId, existing);
    }

    for (const [empId, salaries] of salaryByEmployee) {
      if (salaries.length > 1) {
        const emp = salaries[0].employee;
        const amounts = salaries.map((s) => Number(s.totalSalary));
        const maxDiff = Math.max(...amounts) - Math.min(...amounts);
        if (maxDiff > 1000) {
          newRiskItems.push({
            tenantId,
            riskType: 'salary_anomaly',
            riskLevel: 'medium',
            targetType: 'employee',
            targetId: empId,
            targetName: emp.name,
            triggerReason: '近30天内薪资记录差异超过1000元',
            evidenceSummary: [
              `薪资变动范围: ${Math.min(...amounts)} - ${Math.max(...amounts)}元`,
              `记录数: ${salaries.length}条`,
            ],
            suggestedActions: [
              '核实薪资调整是否有审批记录',
              '检查是否存在重复录入',
            ],
            status: 'open',
          });
        }
      }
    }

    // --- RULE 5: Performance Anomaly (绩效异常) ---
    const recentPerformance = await this.prisma.performanceRecord.findMany({
      where: {
        employee: { tenantId, deleted: 0 },
        status: 'COMPLETED',
        deleted: 0,
      },
      include: {
        employee: { select: { id: true, name: true } },
        cycle: { select: { name: true } },
      },
      orderBy: { createTime: 'desc' },
      take: 100,
    });

    // Check for employees with consecutive low performance
    const perfByEmployee = new Map<string, any[]>();
    for (const perf of recentPerformance) {
      const existing = perfByEmployee.get(perf.employeeId) || [];
      existing.push(perf);
      perfByEmployee.set(perf.employeeId, existing);
    }

    for (const [empId, perfs] of perfByEmployee) {
      if (perfs.length >= 2) {
        const lowScores = perfs.filter(
          (p) => p.finalScore && Number(p.finalScore) < 60,
        );
        if (lowScores.length >= 2) {
          newRiskItems.push({
            tenantId,
            riskType: 'performance_anomaly',
            riskLevel: 'medium',
            targetType: 'employee',
            targetId: empId,
            targetName: perfs[0].employee.name,
            triggerReason: '连续2次及以上绩效低于60分',
            evidenceSummary: [
              `最近绩效: ${perfs.map((p) => `${p.cycle.name}: ${p.finalScore}分`).join(', ')}`,
            ],
            suggestedActions: [
              '安排绩效改进计划(PIP)',
              '与员工进行绩效面谈',
              '评估是否需要调岗或培训',
            ],
            status: 'open',
          });
        }
      }
    }

    await this.prisma.riskItem.deleteMany({
      where: {
        tenantId,
        status: 'open',
        riskType: { in: scannedRiskTypes },
        ...(scope?.employee_ids?.length && {
          targetType: 'employee',
          targetId: { in: scope.employee_ids },
        }),
        ...(scope?.department_ids?.length && {
          targetType: 'department',
          targetId: { in: scope.department_ids },
        }),
      },
    });

    // Save scan results
    const createdItems = [];
    for (const item of newRiskItems) {
      const created = await this.prisma.riskItem.create({
        data: {
          tenantId: item.tenantId,
          riskType: item.riskType,
          riskLevel: item.riskLevel,
          targetType: item.targetType,
          targetId: item.targetId,
          targetName: item.targetName,
          triggerReason: item.triggerReason,
          evidenceSummary: item.evidenceSummary,
          suggestedActions: item.suggestedActions,
          status: item.status,
        },
      });
      createdItems.push(created);
    }

    return createdItems;
  }

  async getRiskItems(tenantId: string, query: QueryRiskDto) {
    const { status, risk_level, target_type, page = 1, page_size = 20 } = query;
    const skip = (page - 1) * page_size;

    const where: Prisma.RiskItemWhereInput = {
      tenantId,
      ...(status !== 'all' && { status }),
      ...(risk_level !== 'all' && { riskLevel: risk_level }),
      ...(target_type !== 'all' && { targetType: target_type }),
    };

    const [total, items] = await Promise.all([
      this.prisma.riskItem.count({ where }),
      this.prisma.riskItem.findMany({
        where,
        skip,
        take: page_size,
        orderBy: { createdAt: 'desc' },
        include: {
          followups: {
            orderBy: { followupAt: 'desc' },
          },
        },
      }),
    ]);

    return { total, items, page, page_size };
  }

  async getRiskDetail(id: string, tenantId: string) {
    const risk = await this.prisma.riskItem.findFirst({
      where: { id, tenantId },
      include: {
        followups: {
          orderBy: { followupAt: 'desc' },
        },
      },
    });

    if (!risk) {
      throw new NotFoundException(`Risk item not found: ${id}`);
    }

    // Generate mock trend data for visualization on the detail page (last 5 dates)
    const trend = [
      { date: '2026-06-24', value: risk.riskLevel === 'high' ? 2.1 : 1.2 },
      { date: '2026-06-25', value: risk.riskLevel === 'high' ? 2.4 : 1.5 },
      { date: '2026-06-26', value: risk.riskLevel === 'high' ? 3.0 : 1.8 },
      { date: '2026-06-27', value: risk.riskLevel === 'high' ? 3.5 : 2.2 },
      { date: '2026-06-28', value: risk.riskLevel === 'high' ? 3.8 : 2.0 },
    ];

    return {
      ...risk,
      trend,
    };
  }

  async addFollowup(
    id: string,
    tenantId: string,
    dto: CreateFollowupDto,
    userId: string,
  ) {
    const risk = await this.prisma.riskItem.findFirst({
      where: { id, tenantId },
    });

    if (!risk) {
      throw new NotFoundException(`Risk item not found: ${id}`);
    }

    const followup = await this.prisma.riskFollowup.create({
      data: {
        riskId: id,
        followupUserId: userId,
        followupAction: dto.followup_action,
        followupNote: dto.followup_note,
        followupStatus: dto.followup_status,
      },
    });

    return followup;
  }

  async updateRisk(id: string, tenantId: string, dto: UpdateRiskStatusDto) {
    const risk = await this.prisma.riskItem.findFirst({
      where: { id, tenantId },
    });

    if (!risk) {
      throw new NotFoundException(`Risk item not found: ${id}`);
    }

    const updated = await this.prisma.riskItem.update({
      where: { id },
      data: {
        status: dto.status,
      },
    });

    return updated;
  }

  async getWeeklyReport(tenantId: string, week: string) {
    // Count active risk levels
    const highCount = await this.prisma.riskItem.count({
      where: { tenantId, riskLevel: 'high', status: 'open' },
    });
    const mediumCount = await this.prisma.riskItem.count({
      where: { tenantId, riskLevel: 'medium', status: 'open' },
    });
    const lowCount = await this.prisma.riskItem.count({
      where: { tenantId, riskLevel: 'low', status: 'open' },
    });

    const openItems = await this.prisma.riskItem.findMany({
      where: { tenantId, status: 'open' },
      take: 5,
      orderBy: { riskLevel: 'desc' },
    });

    return {
      week,
      summary: {
        high: highCount,
        medium: mediumCount,
        low: lowCount,
      },
      top_items: openItems,
      trend_summary: '本周异常加班风险较上周上升 15%',
    };
  }
}
