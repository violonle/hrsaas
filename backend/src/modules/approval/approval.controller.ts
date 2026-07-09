import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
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

  // ─── Approval Process Endpoints ───────────────────────────────────────────

  /** GET /approvals/processes — list all active approval process definitions */
  @Get('processes')
  @RequirePermissions('permission:read')
  findProcesses() {
    return this.approvalService.findProcesses();
  }

  /** POST /approvals/processes — create a new approval process definition */
  @Post('processes')
  @RequirePermissions('permission:write')
  createProcess(
    @Body() dto: { businessType: string; name: string; nodeConfig: any },
  ) {
    return this.approvalService.createProcess(dto);
  }

  /** PUT /approvals/processes/:id — update an existing approval process */
  @Put('processes/:id')
  @RequirePermissions('permission:write')
  updateProcess(
    @Param('id') id: string,
    @Body() dto: { name?: string; nodeConfig?: any; status?: number },
  ) {
    return this.approvalService.updateProcess(id, dto);
  }

  // ─── Approval Instance Endpoints ──────────────────────────────────────────

  /** POST /approvals/initiate — start a new approval flow for a business record */
  @Post('initiate')
  @RequirePermissions('employee:write')
  initiateApproval(
    @Body()
    dto: {
      processId: string;
      businessType: string;
      businessId: string;
      initiatorId: string;
    },
  ) {
    return this.approvalService.initiateApproval(dto);
  }

  /**
   * GET /approvals/instances?businessType=&businessId=
   * — fetch instances for a specific business record
   */
  @Get('instances')
  @RequirePermissions('employee:read')
  getInstancesByBusiness(
    @Query('businessType') businessType: string,
    @Query('businessId') businessId: string,
  ) {
    return this.approvalService.getInstancesByBusiness(businessType, businessId);
  }

  /** GET /approvals/pending — list PENDING approvals for the current user */
  @Get('pending')
  @RequirePermissions('employee:read')
  getMyPendingApprovals(@CurrentUser() user: JwtPayload) {
    return this.approvalService.getMyPendingApprovals(user.sub);
  }

  /**
   * PUT /approvals/instances/:id/process
   * — approve or reject a specific approval instance node
   */
  @Put('instances/:id/process')
  @RequirePermissions('employee:write')
  processApproval(
    @Param('id') instanceId: string,
    @Body('action') action: 'APPROVE' | 'REJECT',
    @Body('comment') comment: string | undefined,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.approvalService.processApproval(
      instanceId,
      user.sub,
      action,
      comment,
    );
  }
}
