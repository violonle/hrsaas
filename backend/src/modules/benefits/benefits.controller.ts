import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { BenefitsService } from './benefits.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('benefits')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class BenefitsController {
  constructor(private readonly benefitsService: BenefitsService) {}

  // Social Insurance
  @Get('insurance')
  @RequirePermissions('salary:read')
  findInsurance(@CurrentUser() user: JwtPayload, @Query('month') month?: string) {
    return this.benefitsService.findInsurance(user.tenantId, month);
  }

  @Get('insurance/employee/:employeeId')
  @RequirePermissions('salary:read')
  findInsuranceByEmployee(@Param('employeeId') employeeId: string) {
    return this.benefitsService.findInsuranceByEmployee(employeeId);
  }

  @Post('insurance')
  @RequirePermissions('salary:write')
  createOrUpdateInsurance(@Body() dto: any) {
    return this.benefitsService.createOrUpdateInsurance(dto);
  }

  @Put('insurance/:id/confirm')
  @RequirePermissions('salary:write')
  confirmInsurance(@Param('id') id: string) {
    return this.benefitsService.confirmInsurance(id);
  }

  // Welfare
  @Get('welfare')
  @RequirePermissions('salary:read')
  findWelfare(@CurrentUser() user: JwtPayload, @Query('employeeId') employeeId?: string) {
    return this.benefitsService.findWelfare(user.tenantId, employeeId);
  }

  @Post('welfare')
  @RequirePermissions('salary:write')
  createWelfare(@Body() dto: any) {
    return this.benefitsService.createWelfare(dto);
  }

  @Delete('welfare/:id')
  @RequirePermissions('salary:write')
  deleteWelfare(@Param('id') id: string) {
    return this.benefitsService.deleteWelfare(id);
  }
}
