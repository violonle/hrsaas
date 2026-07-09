import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /** 获取所有核心指标 */
  @Get()
  @RequirePermissions('employee:read')
  getAllMetrics(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getAllMetrics(user.tenantId);
  }

  /** 人员规模概况 */
  @Get('headcount')
  @RequirePermissions('employee:read')
  getHeadcount(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getHeadcountSummary(user.tenantId);
  }

  /** 部门人员分布 */
  @Get('headcount/by-department')
  @RequirePermissions('employee:read')
  getByDepartment(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getHeadcountByDepartment(user.tenantId);
  }

  /** 人员流动分析（过去12个月） */
  @Get('turnover')
  @RequirePermissions('employee:read')
  getTurnover(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getTurnoverAnalysis(user.tenantId);
  }

  /** 招聘漏斗 */
  @Get('recruitment/funnel')
  @RequirePermissions('recruitment:read')
  getRecruitmentFunnel(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getRecruitmentFunnel(user.tenantId);
  }

  /** 在招职位统计 */
  @Get('recruitment/jobs')
  @RequirePermissions('recruitment:read')
  getOpenJobs(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getOpenJobStats(user.tenantId);
  }

  /** 人力成本分析（过去6个月） */
  @Get('salary/monthly-cost')
  @RequirePermissions('salary:read')
  getSalaryCost(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getSalaryCostAnalysis(user.tenantId);
  }

  /** 本月平均薪资 */
  @Get('salary/average')
  @RequirePermissions('salary:read')
  getAverageSalary(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getAverageSalary(user.tenantId);
  }

  /** 绩效等级分布 */
  @Get('performance/distribution')
  @RequirePermissions('performance:read')
  getPerformanceDistribution(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getPerformanceDistribution(user.tenantId);
  }

  /** 合同到期预警 */
  @Get('contracts/expiring-alert')
  @RequirePermissions('contract:read')
  getContractAlert(@CurrentUser() user: JwtPayload) {
    return this.dashboardService.getContractExpiringAlert(user.tenantId);
  }
}
