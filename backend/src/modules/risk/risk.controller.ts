import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RiskService } from './risk.service';
import { ScanRiskDto, QueryRiskDto, CreateFollowupDto, UpdateRiskStatusDto } from './dto/risk.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('risk')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  /** POST /api/risk/scan */
  @Post('scan')
  @RequirePermissions('risk:write')
  async scan(@Body() dto: ScanRiskDto, @CurrentUser() user: JwtPayload) {
    // Run scan in background or synchronously for the response
    const results = await this.riskService.scanRisks(user.tenantId, dto.mode ?? 'incremental', dto.scope);
    return {
      code: 200,
      message: 'Scan completed successfully',
      data: {
        job_id: `scan-${Date.now()}`,
        status: 'completed',
        results_count: results.length,
      },
    };
  }

  /** GET /api/risk/items */
  @Get('items')
  @RequirePermissions('risk:read')
  async getItems(@Query() query: QueryRiskDto, @CurrentUser() user: JwtPayload) {
    const data = await this.riskService.getRiskItems(user.tenantId, query);
    return {
      code: 200,
      message: 'Fetch successful',
      data,
    };
  }

  /** GET /api/risk/weekly-report */
  @Get('weekly-report')
  @RequirePermissions('risk:read')
  async getWeeklyReport(@Query('week') week: string, @CurrentUser() user: JwtPayload) {
    const targetWeek = week || '2026-W28';
    const data = await this.riskService.getWeeklyReport(user.tenantId, targetWeek);
    return {
      code: 200,
      message: 'Fetch successful',
      data,
    };
  }

  /** GET /api/risk/items/:id */
  @Get('items/:id')
  @RequirePermissions('risk:read')
  async getItemDetail(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    const data = await this.riskService.getRiskDetail(id, user.tenantId);
    return {
      code: 200,
      message: 'Fetch successful',
      data,
    };
  }

  /** POST /api/risk/items/:id/followups */
  @Post('items/:id/followups')
  @RequirePermissions('risk:write')
  async addFollowup(
    @Param('id') id: string,
    @Body() dto: CreateFollowupDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const data = await this.riskService.addFollowup(id, user.tenantId, dto, user.sub);
    return {
      code: 200,
      message: 'Follow-up log added successfully',
      data,
    };
  }

  /** PATCH /api/risk/items/:id */
  @Patch('items/:id')
  @RequirePermissions('risk:write')
  async updateRisk(
    @Param('id') id: string,
    @Body() dto: UpdateRiskStatusDto,
    @CurrentUser() user: JwtPayload,
  ) {
    const data = await this.riskService.updateRisk(id, user.tenantId, dto);
    return {
      code: 200,
      message: 'Risk updated successfully',
      data,
    };
  }
}
