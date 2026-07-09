import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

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
    // Set hours, minutes, seconds to 0 to only compare the date portion
    recordDate.setUTCHours(0, 0, 0, 0);

    return this.prisma.attendanceRecord.upsert({
      where: { employeeId_date: { employeeId, date: recordDate } },
      create: {
        employeeId,
        date: recordDate,
        clockIn: new Date(),
        status: 'NORMAL',
      },
      update: {
        clockIn: new Date(),
      },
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

  async createLeaveRequest(dto: {
    employeeId: string;
    leaveType: string;
    startDate: Date | string;
    endDate: Date | string;
    reason?: string;
  }) {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    return this.prisma.leaveRequest.create({
      data: {
        employeeId: dto.employeeId,
        leaveType: dto.leaveType,
        startDate: start,
        endDate: end,
        days: days,
        reason: dto.reason,
        status: 'PENDING',
      },
      include: {
        employee: { select: { id: true, name: true } },
      },
    });
  }

  async findLeaveRequests(employeeId?: string, status?: string) {
    return this.prisma.leaveRequest.findMany({
      where: {
        deleted: 0,
        ...(employeeId && { employeeId }),
        ...(status && { status }),
      },
      include: {
        employee: { select: { id: true, name: true } },
      },
      orderBy: { createTime: 'desc' },
    });
  }

  async approveLeaveRequest(id: string, approved: boolean) {
    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
      },
      include: {
        employee: { select: { id: true, name: true } },
      },
    });
  }
}
