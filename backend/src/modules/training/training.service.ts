import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TrainingService {
  constructor(private readonly prisma: PrismaService) {}

  // ──────────────── TrainingCourse ────────────────

  async findCourses(query: { keyword?: string; status?: number }) {
    return this.prisma.trainingCourse.findMany({
      where: {
        deleted: 0,
        ...(query.keyword
          ? { name: { contains: query.keyword } }
          : {}),
        ...(query.status !== undefined ? { status: query.status } : {}),
      },
      orderBy: { createTime: 'desc' },
    });
  }

  async createCourse(dto: {
    name: string;
    teacher?: string;
    duration: number;
    description?: string;
    status?: number;
  }) {
    return this.prisma.trainingCourse.create({ data: dto });
  }

  async updateCourse(
    id: string,
    dto: {
      name?: string;
      teacher?: string;
      duration?: number;
      description?: string;
      status?: number;
    },
  ) {
    return this.prisma.trainingCourse.update({ where: { id }, data: dto });
  }

  async deleteCourse(id: string) {
    return this.prisma.trainingCourse.update({
      where: { id },
      data: { deleted: 1 },
    });
  }

  // ──────────────── TrainingRecord ────────────────

  async findRecords(employeeId?: string, courseId?: string) {
    return this.prisma.trainingRecord.findMany({
      where: {
        deleted: 0,
        ...(employeeId ? { employeeId } : {}),
        ...(courseId ? { courseId } : {}),
      },
      include: { course: true },
      orderBy: { createTime: 'desc' },
    });
  }

  async enroll(employeeId: string, courseId: string) {
    return this.prisma.trainingRecord.create({
      data: {
        employeeId,
        courseId,
        status: 'ENROLLED',
      },
    });
  }

  async completeTraining(id: string, score?: number) {
    return this.prisma.trainingRecord.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        ...(score !== undefined ? { score } : {}),
      },
    });
  }
}
