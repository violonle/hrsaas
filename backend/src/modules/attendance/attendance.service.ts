import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== EXISTING (attendance records & leaves) ====================

  async findByEmployee(employeeId: string, month: string, tenantId?: string) {
    const [year, mon] = month.split('-').map(Number);
    const startDate = new Date(year, mon - 1, 1);
    const endDate = new Date(year, mon, 0, 23, 59, 59);

    return this.prisma.attendanceRecord.findMany({
      where: {
        ...(employeeId !== 'ALL' && { employeeId }),
        ...(employeeId === 'ALL' &&
          tenantId && {
            employee: { tenantId, deleted: 0 },
          }),
        date: { gte: startDate, lte: endDate },
        deleted: 0,
      },
      include: {
        employee: { select: { name: true, tenantId: true } },
      },
      orderBy: { date: 'asc' },
    });
  }

  async clockIn(employeeId: string, date: Date | string, tenantId?: string) {
    // Verify employee exists
    if (tenantId) {
      const employee = await this.prisma.employee.findFirst({
        where: { id: employeeId, tenantId, deleted: 0 },
      });
      if (!employee) {
        throw new BadRequestException('员工不存在或不属于当前租户');
      }
    }

    const recordDate = new Date(date);
    recordDate.setUTCHours(0, 0, 0, 0);

    // Check if already clocked in
    const existing = await this.prisma.attendanceRecord.findUnique({
      where: { employeeId_date: { employeeId, date: recordDate } },
    });

    if (existing?.clockIn) {
      throw new BadRequestException('今日已打卡，请勿重复打卡');
    }

    // Check shift assignment
    const assignment = await this.prisma.attendanceAssignment.findFirst({
      where: {
        employeeId,
        startDate: { lte: recordDate },
        OR: [{ endDate: null }, { endDate: { gte: recordDate } }],
      },
      include: { shift: true },
    });

    // Determine status based on shift
    let status = 'NORMAL';
    if (assignment?.shift) {
      const now = new Date();
      const [hours, minutes] = assignment.shift.startTime
        .split(':')
        .map(Number);
      const lateThreshold = assignment.shift.lateAfter || 15;
      const clockInTime = new Date(recordDate);
      clockInTime.setHours(hours, minutes + lateThreshold, 0, 0);

      if (now > clockInTime) {
        status = 'LATE';
      }
    }

    return this.prisma.attendanceRecord.upsert({
      where: { employeeId_date: { employeeId, date: recordDate } },
      create: {
        employeeId,
        date: recordDate,
        clockIn: new Date(),
        status,
      },
      update: { clockIn: new Date(), status },
    });
  }

  async clockOut(employeeId: string, date: Date | string) {
    const recordDate = new Date(date);
    recordDate.setUTCHours(0, 0, 0, 0);

    // Check if clocked in
    const existing = await this.prisma.attendanceRecord.findUnique({
      where: { employeeId_date: { employeeId, date: recordDate } },
    });

    if (!existing?.clockIn) {
      throw new BadRequestException('未打卡上班，无法签退');
    }

    // Check for early leave based on shift
    const assignment = await this.prisma.attendanceAssignment.findFirst({
      where: {
        employeeId,
        startDate: { lte: recordDate },
        OR: [{ endDate: null }, { endDate: { gte: recordDate } }],
      },
      include: { shift: true },
    });

    let status = existing.status;
    if (assignment?.shift) {
      const now = new Date();
      const [hours, minutes] = assignment.shift.endTime.split(':').map(Number);
      const clockOutDeadline = new Date(recordDate);
      clockOutDeadline.setHours(hours, minutes, 0, 0);

      if (now < clockOutDeadline) {
        status = 'EARLY_LEAVE';
      }
    }

    return this.prisma.attendanceRecord.update({
      where: { employeeId_date: { employeeId, date: recordDate } },
      data: { clockOut: new Date(), status },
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
        startDate: start,
        endDate: end,
        days,
        reason: dto.reason,
        status: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findLeaveRequests(employeeId?: string, status?: string) {
    return this.prisma.leaveRequest.findMany({
      where: {
        deleted: 0,
        ...(employeeId && { employeeId }),
        ...(status && { status }),
      },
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
    return this.prisma.attendanceShift.findMany({
      where: { status: 1 },
      orderBy: { name: 'asc' },
    });
  }

  async createShift(dto: any) {
    return this.prisma.attendanceShift.create({
      data: {
        name: dto.name,
        startTime: dto.startTime,
        endTime: dto.endTime,
        lateAfter: dto.lateAfter ?? 15,
        earlyLeaveBefore: dto.earlyLeaveBefore ?? 0,
        restMinutes: dto.restMinutes ?? 60,
      },
    });
  }

  async updateShift(id: string, dto: any) {
    return this.prisma.attendanceShift.update({ where: { id }, data: dto });
  }

  async deleteShift(id: string) {
    return this.prisma.attendanceShift.update({
      where: { id },
      data: { status: 0 },
    });
  }

  async assignShift(dto: any) {
    return this.prisma.attendanceAssignment.create({
      data: {
        employeeId: dto.employeeId,
        shiftId: dto.shiftId,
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
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        hours: dto.hours,
        reason: dto.reason,
        status: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findOvertime(employeeId?: string, status?: string) {
    return this.prisma.overtimeRecord.findMany({
      where: {
        deleted: 0,
        ...(employeeId && { employeeId }),
        ...(status && { status }),
      },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async approveOvertime(id: string, approved: boolean, operatorId?: string) {
    return this.prisma.overtimeRecord.update({
      where: { id },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
        approvedBy: operatorId,
        approvedAt: new Date(),
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  // ==================== BUSINESS TRIP ====================

  async createBusinessTrip(dto: any) {
    return this.prisma.businessTrip.create({
      data: {
        employeeId: dto.employeeId,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        destination: dto.destination,
        purpose: dto.purpose,
        status: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findBusinessTrips(employeeId?: string, status?: string) {
    return this.prisma.businessTrip.findMany({
      where: {
        deleted: 0,
        ...(employeeId && { employeeId }),
        ...(status && { status }),
      },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async approveBusinessTrip(
    id: string,
    approved: boolean,
    operatorId?: string,
  ) {
    return this.prisma.businessTrip.update({
      where: { id },
      data: {
        status: approved ? 'APPROVED' : 'REJECTED',
        approvedBy: operatorId,
        approvedAt: new Date(),
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  // ==================== ABNORMAL ATTENDANCE ====================

  async createAbnormal(dto: any) {
    return this.prisma.attendanceAbnormal.create({
      data: {
        employeeId: dto.employeeId,
        date: new Date(dto.date),
        type: dto.type,
        reason: dto.reason,
        approvalStatus: 'PENDING',
      },
      include: { employee: { select: { id: true, name: true } } },
    });
  }

  async findAbnormals(employeeId?: string, approvalStatus?: string) {
    return this.prisma.attendanceAbnormal.findMany({
      where: {
        ...(employeeId && { employeeId }),
        ...(approvalStatus && { approvalStatus }),
      },
      include: { employee: { select: { id: true, name: true } } },
      orderBy: { createTime: 'desc' },
    });
  }

  async handleAbnormal(
    id: string,
    dto: { approvalStatus: string; remark?: string },
    operatorId?: string,
  ) {
    const abnormal = await this.prisma.attendanceAbnormal.findFirst({
      where: { id },
    });
    if (!abnormal)
      throw new NotFoundException(`Abnormal record not found: ${id}`);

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
