import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateOfferDto,
  UpdateOfferDto,
  QueryOfferDto,
  CreateInterviewDto,
  UpdateInterviewDto,
} from './dto/offer.dto';

@Injectable()
export class OffersService {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== OFFER ====================

  async createOffer(dto: CreateOfferDto, createdBy?: string) {
    // Verify candidate exists
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: dto.candidateId, deleted: 0 },
    });
    if (!candidate)
      throw new NotFoundException(`Candidate not found: ${dto.candidateId}`);

    const offer = await this.prisma.offer.create({
      data: {
        candidateId: dto.candidateId,
        jobId: dto.jobId ?? candidate.jobId ?? null,
        position: dto.position,
        salary: dto.salary,
        startDate: new Date(dto.startDate),
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        remark: dto.remark,
        createdBy: createdBy ?? null,
        status: 'DRAFT',
      },
      include: {
        candidate: {
          select: { id: true, name: true, phone: true, email: true },
        },
        job: { select: { id: true, position: true } },
      },
    });
    return offer;
  }

  async findOffers(query: QueryOfferDto) {
    return this.prisma.offer.findMany({
      where: {
        deleted: 0,
        ...(query.candidateId && { candidateId: query.candidateId }),
        ...(query.status && { status: query.status }),
      },
      include: {
        candidate: {
          select: { id: true, name: true, phone: true, email: true },
        },
        job: { select: { id: true, position: true } },
      },
      orderBy: { createTime: 'desc' },
    });
  }

  async findOneOffer(id: string) {
    const offer = await this.prisma.offer.findFirst({
      where: { id, deleted: 0 },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            resumeUrl: true,
          },
        },
        job: { select: { id: true, position: true, departmentId: true } },
      },
    });
    if (!offer) throw new NotFoundException(`Offer not found: ${id}`);
    return offer;
  }

  async updateOffer(id: string, dto: UpdateOfferDto) {
    const offer = await this.findOneOffer(id);
    if (offer.status !== 'DRAFT' && offer.status !== 'PENDING_APPROVAL') {
      throw new BadRequestException(
        `Offer in status '${offer.status}' cannot be edited`,
      );
    }
    return this.prisma.offer.update({
      where: { id: offer.id },
      data: {
        ...(dto.position !== undefined && { position: dto.position }),
        ...(dto.salary !== undefined && { salary: dto.salary }),
        ...(dto.startDate !== undefined && {
          startDate: new Date(dto.startDate),
        }),
        ...(dto.expiresAt !== undefined && {
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        }),
        ...(dto.remark !== undefined && { remark: dto.remark }),
      },
      include: {
        candidate: {
          select: { id: true, name: true, phone: true, email: true },
        },
        job: { select: { id: true, position: true } },
      },
    });
  }

  /** Submit for approval: DRAFT -> PENDING_APPROVAL */
  async submitForApproval(id: string) {
    const offer = await this.findOneOffer(id);
    if (offer.status !== 'DRAFT') {
      throw new BadRequestException(
        `Only DRAFT offers can be submitted for approval`,
      );
    }
    return this.prisma.offer.update({
      where: { id: offer.id },
      data: { status: 'PENDING_APPROVAL' },
    });
  }

  /** Send offer to candidate: PENDING_APPROVAL -> SENT */
  async sendOffer(id: string) {
    const offer = await this.findOneOffer(id);
    if (offer.status !== 'PENDING_APPROVAL' && offer.status !== 'DRAFT') {
      throw new BadRequestException(
        `Offer cannot be sent from status '${offer.status}'`,
      );
    }
    // Check expiry
    if (offer.expiresAt && new Date(offer.expiresAt) < new Date()) {
      throw new BadRequestException(`Offer has expired and cannot be sent`);
    }
    return this.prisma.offer.update({
      where: { id: offer.id },
      data: { status: 'SENT' },
    });
  }

  /** Candidate accepts: SENT -> ACCEPTED, mark candidate HIRED, auto-create employee */
  async acceptOffer(id: string) {
    const offer = await this.findOneOffer(id);
    if (offer.status !== 'SENT') {
      throw new BadRequestException(`Only SENT offers can be accepted`);
    }

    const tenantId = offer.candidate?.phone ? 'default' : 'default';

    // Get the tenantId from the job's department
    let resolvedTenantId = 'default';
    if (offer.job?.departmentId) {
      const dept = await this.prisma.orgDepartment.findUnique({
        where: { id: offer.job.departmentId },
        select: { tenantId: true },
      });
      if (dept) resolvedTenantId = dept.tenantId;
    }

    // Generate employee number
    const today = new Date();
    const prefix = `EMP-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}-`;
    const count = await this.prisma.employee.count({
      where: { tenantId: resolvedTenantId },
    });
    const employeeNo = `${prefix}${String(count + 1).padStart(4, '0')}`;

    // Create employee record from offer data
    const employee = await this.prisma.employee.create({
      data: {
        tenantId: resolvedTenantId,
        employeeNo,
        name: offer.candidate.name,
        gender: 'MALE',
        phone: offer.candidate.phone ?? null,
        email: offer.candidate.email ?? null,
        departmentId: offer.job?.departmentId ?? '',
        positionId: '',
        entryDate: new Date(offer.startDate),
        status: 'PROBATION',
      },
    });

    const [updated] = await this.prisma.$transaction([
      this.prisma.offer.update({
        where: { id: offer.id },
        data: { status: 'ACCEPTED', signedAt: new Date() },
      }),
      this.prisma.candidate.updateMany({
        where: { id: offer.candidateId },
        data: { stage: 'HIRED' },
      }),
      this.prisma.employeeStatusHistory.create({
        data: {
          employeeId: employee.id,
          actionType: 'ENTRY',
          afterDeptId: offer.job?.departmentId ?? null,
          afterPosition: null,
          remark: `从Offer自动入职，Offer ID: ${offer.id}`,
        },
      }),
    ]);
    return { offer: updated, employee };
  }

  /** Candidate declines: -> DECLINED */
  async declineOffer(id: string) {
    const offer = await this.findOneOffer(id);
    if (offer.status === 'ACCEPTED' || offer.status === 'DECLINED') {
      throw new BadRequestException(
        `Offer already ${offer.status.toLowerCase()}`,
      );
    }
    return this.prisma.offer.update({
      where: { id: offer.id },
      data: { status: 'DECLINED' },
    });
  }

  async deleteOffer(id: string) {
    const offer = await this.findOneOffer(id);
    return this.prisma.offer.update({
      where: { id: offer.id },
      data: { deleted: 1 },
    });
  }

  // ==================== INTERVIEW ====================

  async createInterview(dto: CreateInterviewDto) {
    const candidate = await this.prisma.candidate.findFirst({
      where: { id: dto.candidateId, deleted: 0 },
    });
    if (!candidate)
      throw new NotFoundException(`Candidate not found: ${dto.candidateId}`);

    const interview = await this.prisma.interview.create({
      data: {
        candidateId: dto.candidateId,
        round: dto.round ?? 1,
        scheduledAt: new Date(dto.scheduledAt),
        interviewers: dto.interviewers,
        feedback: dto.feedback,
        result: 'PENDING',
      },
      include: {
        candidate: { select: { id: true, name: true } },
      },
    });

    // Move candidate to INTERVIEW stage if still NEW/SCREENING
    if (candidate.stage === 'NEW' || candidate.stage === 'SCREENING') {
      await this.prisma.candidate.update({
        where: { id: candidate.id },
        data: { stage: 'INTERVIEW' },
      });
    }
    return interview;
  }

  async findInterviews(candidateId?: string) {
    return this.prisma.interview.findMany({
      where: {
        deleted: 0,
        ...(candidateId && { candidateId }),
      },
      include: {
        candidate: { select: { id: true, name: true } },
      },
      orderBy: { scheduledAt: 'desc' },
    });
  }

  async updateInterview(id: string, dto: UpdateInterviewDto) {
    const interview = await this.prisma.interview.findFirst({
      where: { id, deleted: 0 },
    });
    if (!interview) throw new NotFoundException(`Interview not found: ${id}`);

    const updated = await this.prisma.interview.update({
      where: { id: interview.id },
      data: {
        ...(dto.result !== undefined && { result: dto.result }),
        ...(dto.feedback !== undefined && { feedback: dto.feedback }),
        ...(dto.round !== undefined && { round: dto.round }),
      },
      include: {
        candidate: { select: { id: true, name: true } },
      },
    });

    // If interview passed and has feedback, optionally advance candidate to OFFER stage
    if (dto.result === 'PASS') {
      await this.prisma.candidate.updateMany({
        where: { id: interview.candidateId, stage: 'INTERVIEW' },
        data: { stage: 'OFFER' },
      });
    }
    return updated;
  }
}
