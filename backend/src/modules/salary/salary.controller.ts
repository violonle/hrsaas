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
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('month') month?: string,
  ) {
    return this.salaryService.findAll(user.tenantId, month);
  }

  @Post()
  @RequirePermissions('salary:write')
  create(@Body() dto: any) {
    return this.salaryService.create(dto);
  }

  @Put(':id/confirm')
  @RequirePermissions('salary:write')
  confirm(@Param('id') id: string) {
    return this.salaryService.confirm(id);
  }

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
