import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ApprovalService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Approval Process ─────────────────────────────────────────────────────

  /** Returns all active (non-deleted, enabled) approval processes. */
  findProcesses() {
    return this.prisma.approvalProcess.findMany({
      where: {
        deleted: 0,
        status: 1,
      },
      orderBy: { createTime: 'desc' },
    });
  }

  /** Creates a new approval process definition. */
  createProcess(dto: {
    businessType: string;
    name: string;
    nodeConfig: any;
  }) {
    return this.prisma.approvalProcess.create({
      data: {
        businessType: dto.businessType,
        name: dto.name,
        nodeConfig: dto.nodeConfig,
      },
    });
  }

  /** Updates an existing approval process by id. */
  updateProcess(
    id: string,
    dto: { name?: string; nodeConfig?: any; status?: number },
  ) {
    return this.prisma.approvalProcess.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.nodeConfig !== undefined && { nodeConfig: dto.nodeConfig }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
    });
  }

  // ─── Approval Instance ────────────────────────────────────────────────────

  /** Creates a new approval instance for a given business record. */
  initiateApproval(dto: {
    processId: string;
    businessType: string;
    businessId: string;
    initiatorId: string;
  }) {
    return this.prisma.approvalInstance.create({
      data: {
        processId: dto.processId,
        businessType: dto.businessType,
        businessId: dto.businessId,
        initiatorId: dto.initiatorId,
        currentNodeIdx: 0,
        status: 'PENDING',
      },
    });
  }

  /** Fetches all instances for a specific business record, including logs. */
  getInstancesByBusiness(businessType: string, businessId: string) {
    return this.prisma.approvalInstance.findMany({
      where: { businessType, businessId },
      include: { logs: true },
      orderBy: { createTime: 'desc' },
    });
  }

  /**
   * Returns all PENDING approval instances including their logs.
   * Fine-grained filtering by approver node can be handled on the frontend
   * or enhanced here once a full role/user lookup is available.
   */
  getMyPendingApprovals(_approverId: string) {
    return this.prisma.approvalInstance.findMany({
      where: { status: 'PENDING' },
      include: { logs: true },
    });
  }

  /**
   * Records an approval action (APPROVE / REJECT) on an instance.
   * - On REJECT: marks the instance as REJECTED.
   * - On APPROVE: advances to the next node, or marks APPROVED when all nodes pass.
   */
  async processApproval(
    instanceId: string,
    approverId: string,
    action: 'APPROVE' | 'REJECT',
    comment?: string,
  ) {
    // 1. Fetch the current instance.
    const instance = await this.prisma.approvalInstance.findUnique({
      where: { id: instanceId },
    });
    if (!instance) {
      throw new NotFoundException(`ApprovalInstance ${instanceId} not found`);
    }

    // 2. Record the approval log entry.
    await this.prisma.approvalLog.create({
      data: {
        instanceId,
        nodeIdx: instance.currentNodeIdx,
        approverId,
        action,
        comment: comment ?? null,
      },
    });

    // 3. Determine next status / node index.
    let updatedInstance: typeof instance;

    if (action === 'REJECT') {
      updatedInstance = await this.prisma.approvalInstance.update({
        where: { id: instanceId },
        data: { status: 'REJECTED' },
        include: { logs: true },
      } as any);
    } else {
      // APPROVE path: check whether this was the last node.
      const process = await this.prisma.approvalProcess.findUnique({
        where: { id: instance.processId },
      });
      if (!process) {
        throw new NotFoundException(
          `ApprovalProcess ${instance.processId} not found`,
        );
      }

      const nodeConfig: any[] = Array.isArray(process.nodeConfig)
        ? (process.nodeConfig as any[])
        : [];

      const isLastNode =
        instance.currentNodeIdx + 1 >= nodeConfig.length;

      updatedInstance = await this.prisma.approvalInstance.update({
        where: { id: instanceId },
        data: isLastNode
          ? { status: 'APPROVED' }
          : { currentNodeIdx: instance.currentNodeIdx + 1 },
        include: { logs: true },
      } as any);
    }

    return updatedInstance;
  }
}
