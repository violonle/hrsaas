import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { SalaryService } from './salary.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('salary')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SalaryController {
  constructor(private readonly salaryService: SalaryService) {}

  @Get()
  @RequirePermissions('salary:read')
  findAll(@CurrentUser() user: JwtPayload, @Query('month') month?: string) {
    return this.salaryService.findAll(user.tenantId, month);
  }

  @Get(':id')
  @RequirePermissions('salary:read')
  findOne(@Param('id') id: string) {
    return this.salaryService.findOne(id);
  }

  @Post()
  @RequirePermissions('salary:write')
  create(@Body() dto: any) {
    return this.salaryService.create(dto);
  }

  @Put(':id')
  @RequirePermissions('salary:write')
  update(@Param('id') id: string, @Body() dto: any) {
    return this.salaryService.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('salary:write')
  remove(@Param('id') id: string) {
    return this.salaryService.remove(id);
  }

  @Put(':id/confirm')
  @RequirePermissions('salary:write')
  confirm(@Param('id') id: string) {
    return this.salaryService.confirm(id);
  }

  @Put(':id/paid')
  @RequirePermissions('salary:write')
  markAsPaid(@Param('id') id: string) {
    return this.salaryService.markAsPaid(id);
  }

  // Config
  @Get('config')
  @RequirePermissions('salary:read')
  findConfig(@CurrentUser() user: JwtPayload) {
    return this.salaryService.findConfig(user.tenantId);
  }

  @Put('config/:id')
  @RequirePermissions('salary:write')
  updateConfig(@Param('id') id: string, @Body() dto: any) {
    return this.salaryService.updateConfig(id, dto);
  }

  // Calculation
  @Post('calculate')
  @RequirePermissions('salary:write')
  calculate(@CurrentUser() user: JwtPayload, @Body('employeeId') employeeId: string, @Body('month') month: string) {
    return this.salaryService.calculate(employeeId, month, user.tenantId);
  }

  @Post('batch-calculate')
  @RequirePermissions('salary:write')
  batchCalculate(@CurrentUser() user: JwtPayload, @Body('month') month: string) {
    return this.salaryService.batchCalculate(user.tenantId, month);
  }

  // Payslip
  @Get(':id/payslip')
  @RequirePermissions('salary:read')
  getPayslip(@Param('id') id: string) {
    return this.salaryService.getPayslip(id);
  }

  // Employee history
  @Get('employee/:employeeId')
  @RequirePermissions('salary:read')
  findByEmployee(@Param('employeeId') employeeId: string) {
    return this.salaryService.findByEmployee(employeeId);
  }

  @Get('employee/:employeeId/history')
  @RequirePermissions('salary:read')
  getAdjustmentLog(@Param('employeeId') employeeId: string) {
    return this.salaryService.getAdjustmentLog(employeeId);
  }
}
