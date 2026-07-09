import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RecruitmentService {
  constructor(private readonly prisma: PrismaService) {}

  async findJobs(query: { status?: string; departmentId?: string; tenantId: string }) {
    return this.prisma.recruitmentJob.findMany({
      where: {
        // Filter by tenant via the department relation
        department: {
          tenantId: query.tenantId,
          deleted: 0,
        },
        deleted: 0,
        ...(query.status && { status: query.status }),
        ...(query.departmentId && { departmentId: query.departmentId }),
      },
      include: {
        candidates: true,
      },
      orderBy: { createTime: 'desc' },
    });
  }

  async createJob(dto: {
    position: string;
    departmentId: string;
    headCount: number;
    requirement: string;
    status?: string;
  }) {
    return this.prisma.recruitmentJob.create({
      data: {
        position: dto.position,
        departmentId: dto.departmentId,
        headCount: dto.headCount,
        requirement: dto.requirement,
        status: dto.status ?? 'OPEN',
      },
    });
  }

  async updateJob(
    id: string,
    dto: Partial<{
      position: string;
      departmentId: string;
      headCount: number;
      requirement: string;
      status: string;
    }>,
  ) {
    return this.prisma.recruitmentJob.update({
      where: { id },
      data: dto,
    });
  }

  async findCandidates(jobId: string) {
    return this.prisma.candidate.findMany({
      where: { jobId, deleted: 0 },
      include: {
        job: { select: { id: true, position: true } },
        interviews: {
          orderBy: { scheduledAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createTime: 'desc' },
    });
  }

  async createCandidate(dto: {
    name: string;
    email?: string;
    phone?: string;
    jobId: string;
    resumeUrl?: string;
    evaluation?: string;
  }) {
    return this.prisma.candidate.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        jobId: dto.jobId,
        resumeUrl: dto.resumeUrl,
        evaluation: dto.evaluation,
        stage: 'NEW',
      },
      include: { job: { select: { id: true, position: true } } },
    });
  }

  async updateCandidateStage(id: string, stage: string) {
    return this.prisma.candidate.update({
      where: { id },
      data: { stage },
      include: { job: { select: { id: true, position: true } } },
    });
  }
}
