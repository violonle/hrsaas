import {
  Controller, Get, Post, Put, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApprovalService } from './approval.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('approvals')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ApprovalController {
  constructor(private readonly approvalService: ApprovalService) {}

  // ─── Process Definition ──────────────────────────────────

  @Get('processes')
  @RequirePermissions('permission:read')
  findProcesses() { return this.approvalService.findProcesses(); }

  @Post('processes')
  @RequirePermissions('permission:write')
  createProcess(@Body() dto: { businessType: string; name: string; nodeConfig: any }) {
    return this.approvalService.createProcess(dto);
  }

  @Put('processes/:id')
  @RequirePermissions('permission:write')
  updateProcess(@Param('id') id: string, @Body() dto: any) {
    return this.approvalService.updateProcess(id, dto);
  }

  // ─── Initiation ──────────────────────────────────────────

  @Post('initiate')
  @RequirePermissions('employee:write')
  initiateApproval(@Body() dto: { processId: string; businessType: string; businessId: string; initiatorId: string }) {
    return this.approvalService.initiateApproval(dto);
  }

  /** 自动匹配审批模板，未匹配则直接通过 */
  @Post('auto-initiate')
  @RequirePermissions('employee:write')
  autoInitiateApproval(@Body() dto: { businessType: string; businessId: string }, @CurrentUser() user: JwtPayload) {
    return this.approvalService.autoInitiateApproval({
      ...dto,
      initiatorId: user.sub,
    });
  }

  // ─── Query ────────────────���──────────────────────────────

  @Get('instances')
  @RequirePermissions('employee:read')
  getInstancesByBusiness(@Query('businessType') businessType: string, @Query('businessId') businessId: string) {
    return this.approvalService.getInstancesByBusiness(businessType, businessId);
  }

  @Get('pending')
  @RequirePermissions('employee:read')
  getMyPendingApprovals(@CurrentUser() user: JwtPayload) {
    return this.approvalService.getMyPendingApprovals(user.sub);
  }

  // ─── Processing ──────────────────────────────────────────

  @Put('instances/:id/process')
  @RequirePermissions('employee:write')
  processApproval(
    @Param('id') instanceId: string,
    @Body('action') action: 'APPROVE' | 'REJECT',
    @Body('comment') comment: string | undefined,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.approvalService.processApproval(instanceId, user.sub, action, comment);
  }
}
