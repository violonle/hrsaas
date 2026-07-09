import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards,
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
    return this.attendanceService.findByEmployee(employeeId ?? user.sub, month);
  }

  @Post('clock-in')
  @RequirePermissions('attendance:write')
  clockIn(@CurrentUser() user: JwtPayload, @Body('date') date: string, @Body('employeeId') employeeId?: string) {
    const empId = employeeId || user.sub;
    return this.attendanceService.clockIn(empId, date);
  }

  @Post('clock-out')
  @RequirePermissions('attendance:write')
  clockOut(@CurrentUser() user: JwtPayload, @Body('date') date: string, @Body('employeeId') employeeId?: string) {
    const empId = employeeId || user.sub;
    return this.attendanceService.clockOut(empId, date);
  }

  // Shift management
  @Get('shifts')
  @RequirePermissions('attendance:read')
  findShifts() {
    return this.attendanceService.findShifts();
  }

  @Post('shifts')
  @RequirePermissions('attendance:write')
  createShift(@Body() dto: any) {
    return this.attendanceService.createShift(dto);
  }

  @Put('shifts/:id')
  @RequirePermissions('attendance:write')
  updateShift(@Param('id') id: string, @Body() dto: any) {
    return this.attendanceService.updateShift(id, dto);
  }

  @Delete('shifts/:id')
  @RequirePermissions('attendance:write')
  deleteShift(@Param('id') id: string) {
    return this.attendanceService.deleteShift(id);
  }

  @Get('assignments')
  @RequirePermissions('attendance:read')
  findAssignments(@Query('employeeId') employeeId?: string) {
    return this.attendanceService.findAssignments(employeeId);
  }

  @Post('assignments')
  @RequirePermissions('attendance:write')
  assignShift(@Body() dto: any) {
    return this.attendanceService.assignShift(dto);
  }

  // Overtime
  @Get('overtime')
  @RequirePermissions('attendance:read')
  findOvertime(@Query('employeeId') employeeId?: string, @Query('status') status?: string) {
    return this.attendanceService.findOvertime(employeeId, status);
  }

  @Post('overtime')
  @RequirePermissions('attendance:write')
  createOvertime(@Body() dto: any) {
    return this.attendanceService.createOvertime(dto);
  }

  @Put('overtime/:id/approve')
  @RequirePermissions('attendance:write')
  approveOvertime(@Param('id') id: string, @Body('approved') approved: boolean, @CurrentUser() user: JwtPayload) {
    return this.attendanceService.approveOvertime(id, approved, user.sub);
  }

  // Business trip
  @Get('business-trip')
  @RequirePermissions('attendance:read')
  findBusinessTrips(@Query('employeeId') employeeId?: string, @Query('status') status?: string) {
    return this.attendanceService.findBusinessTrips(employeeId, status);
  }

  @Post('business-trip')
  @RequirePermissions('attendance:write')
  createBusinessTrip(@Body() dto: any) {
    return this.attendanceService.createBusinessTrip(dto);
  }

  @Put('business-trip/:id/approve')
  @RequirePermissions('attendance:write')
  approveBusinessTrip(@Param('id') id: string, @Body('approved') approved: boolean, @CurrentUser() user: JwtPayload) {
    return this.attendanceService.approveBusinessTrip(id, approved, user.sub);
  }

  // Abnormal handling
  @Get('abnormal')
  @RequirePermissions('attendance:read')
  findAbnormals(@Query('employeeId') employeeId?: string, @Query('approvalStatus') approvalStatus?: string) {
    return this.attendanceService.findAbnormals(employeeId, approvalStatus);
  }

  @Post('abnormal')
  @RequirePermissions('attendance:write')
  createAbnormal(@Body() dto: any) {
    return this.attendanceService.createAbnormal(dto);
  }

  @Put('abnormal/:id/handle')
  @RequirePermissions('attendance:write')
  handleAbnormal(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: JwtPayload) {
    return this.attendanceService.handleAbnormal(id, dto, user.sub);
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
  findLeaveRequests(@Query('employeeId') employeeId?: string, @Query('status') status?: string) {
    return this.attendanceService.findLeaveRequests(employeeId, status);
  }

  @Put(':id/approve')
  @RequirePermissions('attendance:write')
  approveLeaveRequest(@Param('id') id: string, @Body('approved') approved: boolean) {
    return this.attendanceService.approveLeaveRequest(id, approved);
  }
}
