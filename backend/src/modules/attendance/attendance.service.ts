import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== EXISTING (attendance records & leaves) ====================

  async findByEmployee(employeeId: string, month: string) {
    const [year, mon] = month.split('-').map(Number);
    const startDate = new Date(year, mon - 1, 1);
    const endDate = new Date(year, mon, 0, 23, 59, 59);

    return this.prisma.attendanceRecord.findMany({
      where: {
        ...(employeeId !== 'ALL' && { employeeId }),
        date: { gte: startDate, lte: endDate },
        deleted: 0,
      },
      include: {
        employee: { select: { name: true } },
      },
      orderBy: { date: 'asc' },
    });
  }

  async clockIn(employeeId: string, date: Date | string) {
    const recordDate = new Date(date);
    recordDate.setUTCHours(0, 0, 0, 0);
    return this.prisma.attendanceRecord.upsert({
      where: { employeeId_date: { employeeId, date: recordDate } },
      create: { employeeId, date: recordDate, clockIn: new Date(), status: 'NORMAL' },
      update: { clockIn: new Date() },
    });
  }

  async clockOut(employeeId: string, date: Date | string) {
    const recordDate = new Date(date);
    recordDate.setUTCHours(0, 0, 0, 0);
    return this.prisma.attendanceRecord.update({
      where: { employeeId_date: { employeeId, date: recordDate } },
      data: { clockOut: new Date() },
    });
  }

  async createLeaveRequest(dto: any) {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
    return this.prisma.leaveRequest.create({
      data: {
        employeeId: dto.employeeId,
        leaveType: dto.leaveType,
        startDate: start, endDate: end, days,
        reason: dto.reason, status: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findLeaveRequests(employeeId?: string, status?: string) {
    return this.prisma.leaveRequest.findMany({
      where: { deleted: 0, ...(employeeId && { employeeId }), ...(status && { status }) },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async approveLeaveRequest(id: string, approved: boolean) {
    return this.prisma.leaveRequest.update({
      where: { id },
      data: { status: approved ? 'APPROVED' : 'REJECTED' },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  // ==================== SHIFT MANAGEMENT ====================

  async findShifts() {
    return this.prisma.attendanceShift.findMany({ where: { status: 1 }, orderBy: { name: 'asc' } });
  }

  async createShift(dto: any) {
    return this.prisma.attendanceShift.create({
      data: {
        name: dto.name, startTime: dto.startTime, endTime: dto.endTime,
        lateAfter: dto.lateAfter ?? 15, earlyLeaveBefore: dto.earlyLeaveBefore ?? 0,
        restMinutes: dto.restMinutes ?? 60,
      },
    });
  }

  async updateShift(id: string, dto: any) {
    return this.prisma.attendanceShift.update({ where: { id }, data: dto });
  }

  async deleteShift(id: string) {
    return this.prisma.attendanceShift.update({ where: { id }, data: { status: 0 } });
  }

  async assignShift(dto: any) {
    return this.prisma.attendanceAssignment.create({
      data: {
        employeeId: dto.employeeId, shiftId: dto.shiftId,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      },
      include: { shift: true, employee: { select: { id: true, name: true } } },
    });
  }

  async findAssignments(employeeId?: string) {
    return this.prisma.attendanceAssignment.findMany({
      where: { ...(employeeId && { employeeId }) },
      include: { shift: true, employee: { select: { id: true, name: true } } },
      orderBy: { startDate: 'desc' },
    });
  }

  // ==================== OVERTIME ====================

  async createOvertime(dto: any) {
    return this.prisma.overtimeRecord.create({
      data: {
        employeeId: dto.employeeId,
        startDate: new Date(dto.startDate), endDate: new Date(dto.endDate),
        hours: dto.hours, reason: dto.reason, status: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findOvertime(employeeId?: string, status?: string) {
    return this.prisma.overtimeRecord.findMany({
      where: { deleted: 0, ...(employeeId && { employeeId }), ...(status && { status }) },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async approveOvertime(id: string, approved: boolean, operatorId?: string) {
    return this.prisma.overtimeRecord.update({
      where: { id },
      data: { status: approved ? 'APPROVED' : 'REJECTED', approvedBy: operatorId, approvedAt: new Date() },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  // ==================== BUSINESS TRIP ====================

  async createBusinessTrip(dto: any) {
    return this.prisma.businessTrip.create({
      data: {
        employeeId: dto.employeeId,
        startDate: new Date(dto.startDate), endDate: new Date(dto.endDate),
        destination: dto.destination, purpose: dto.purpose, status: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findBusinessTrips(employeeId?: string, status?: string) {
    return this.prisma.businessTrip.findMany({
      where: { deleted: 0, ...(employeeId && { employeeId }), ...(status && { status }) },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async approveBusinessTrip(id: string, approved: boolean, operatorId?: string) {
    return this.prisma.businessTrip.update({
      where: { id },
      data: { status: approved ? 'APPROVED' : 'REJECTED', approvedBy: operatorId, approvedAt: new Date() },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  // ==================== ABNORMAL ATTENDANCE ====================

  async createAbnormal(dto: any) {
    return this.prisma.attendanceAbnormal.create({
      data: {
        employeeId: dto.employeeId, date: new Date(dto.date),
        type: dto.type, reason: dto.reason, approvalStatus: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findAbnormals(employeeId?: string, approvalStatus?: string) {
    return this.prisma.attendanceAbnormal.findMany({
      where: { ...(employeeId && { employeeId }), ...(approvalStatus && { approvalStatus }) },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async handleAbnormal(id: string, dto: { approvalStatus: string; remark?: string }, operatorId?: string) {
    const abnormal = await this.prisma.attendanceAbnormal.findFirst({ where: { id } });
    if (!abnormal) throw new NotFoundException(`Abnormal record not found: ${id}`);

    return this.prisma.attendanceAbnormal.update({
      where: { id },
      data: {
        approvalStatus: dto.approvalStatus,
        handledBy: operatorId,
        handledAt: new Date(),
        remark: dto.remark,
      },
    });
  }
}
