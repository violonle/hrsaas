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
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';

@Controller('attendance')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  @RequirePermissions('attendance:read')
  findByEmployee(
    @CurrentUser() user: JwtPayload,
    @Query('employeeId') employeeId: string,
    @Query('month') month: string,
  ) {
    return this.attendanceService.findByEmployee(
      employeeId ?? user.sub,
      month,
    );
  }

  @Post('clock-in')
  @RequirePermissions('attendance:write')
  clockIn(
    @CurrentUser() user: JwtPayload,
    @Body('date') date: string,
  ) {
    return this.attendanceService.clockIn(user.sub, date);
  }

  @Post('clock-out')
  @RequirePermissions('attendance:write')
  clockOut(
    @CurrentUser() user: JwtPayload,
    @Body('date') date: string,
  ) {
    return this.attendanceService.clockOut(user.sub, date);
  }
}

@Controller('leave-requests')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class LeaveRequestsController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @RequirePermissions('attendance:write')
  createLeaveRequest(@Body() dto: any) {
    return this.attendanceService.createLeaveRequest(dto);
  }

  @Get()
  @RequirePermissions('attendance:read')
  findLeaveRequests(
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: string,
  ) {
    return this.attendanceService.findLeaveRequests(employeeId, status);
  }

  @Put(':id/approve')
  @RequirePermissions('attendance:write')
  approveLeaveRequest(
    @Param('id') id: string,
    @Body('approved') approved: boolean,
  ) {
    return this.attendanceService.approveLeaveRequest(id, approved);
  }
}
