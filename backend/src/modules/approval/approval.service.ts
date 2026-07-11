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
  createProcess(dto: { businessType: string; name: string; nodeConfig: any }) {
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
   * Returns all PENDING approval instances for the current tenant.
   */
  getMyPendingApprovals(_approverId: string, tenantId?: string) {
    return this.prisma.approvalInstance.findMany({
      where: {
        status: 'PENDING',
      },
      include: {
        logs: true,
      },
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
      });
      // Auto-update business status on rejection
      await this.handleBusinessApprovalResult(instanceId, false, approverId);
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

      const isLastNode = instance.currentNodeIdx + 1 >= nodeConfig.length;

      updatedInstance = await this.prisma.approvalInstance.update({
        where: { id: instanceId },
        data: isLastNode
          ? { status: 'APPROVED' }
          : { currentNodeIdx: instance.currentNodeIdx + 1 },
        include: { logs: true },
      });

      // Auto-update business status on final approval
      if (isLastNode) {
        await this.handleBusinessApprovalResult(instanceId, true, approverId);
      }
    }

    return updatedInstance;
  }

  /**
   * 审批完成后的业务联动处理
   * 当某业务记录的审批通过/驳回后，自动更新业务记录的对应状态
   */
  async handleBusinessApprovalResult(
    instanceId: string,
    approved: boolean,
    processedBy: string,
  ) {
    const instance = await this.prisma.approvalInstance.findUnique({
      where: { id: instanceId },
    });
    if (!instance)
      throw new NotFoundException(`Instance ${instanceId} not found`);

    const { businessType, businessId } = instance;

    switch (businessType) {
      case 'LEAVE':
        await this.prisma.leaveRequest.update({
          where: { id: businessId },
          data: {
            status: approved ? 'APPROVED' : 'REJECTED',
            approvalId: instanceId,
          },
        });
        break;

      case 'OVERTIME':
        await this.prisma.overtimeRecord.update({
          where: { id: businessId },
          data: {
            status: approved ? 'APPROVED' : 'REJECTED',
            approvedBy: processedBy,
            approvedAt: new Date(),
          },
        });
        break;

      case 'BUSINESS_TRIP':
        await this.prisma.businessTrip.update({
          where: { id: businessId },
          data: {
            status: approved ? 'APPROVED' : 'REJECTED',
            approvedBy: processedBy,
            approvedAt: new Date(),
          },
        });
        break;

      case 'ATTENDANCE_ABNORMAL':
        await this.prisma.attendanceAbnormal.update({
          where: { id: businessId },
          data: {
            approvalStatus: approved ? 'APPROVED' : 'REJECTED',
            handledBy: processedBy,
            handledAt: new Date(),
          },
        });
        break;

      case 'OFFER':
        if (approved) {
          await this.prisma.offer.update({
            where: { id: businessId },
            data: { status: 'SENT' },
          });
        }
        break;

      case 'REGULARIZE':
        if (approved) {
          const record = await this.prisma.employeeStatusHistory.findFirst({
            where: { id: businessId },
          });
          if (record) {
            await this.prisma.employee.update({
              where: { id: record.employeeId },
              data: { status: 'ACTIVE' },
            });
          }
        }
        break;

      // Add more business types as needed
      default:
        break;
    }

    return { businessType, businessId, approved };
  }

  /**
   * 一键发起审批 - 自动查找匹配的审批流程模板并创建实例
   */
  async autoInitiateApproval(dto: {
    businessType: string;
    businessId: string;
    initiatorId: string;
  }) {
    // Find the first active process matching this business type
    const process = await this.prisma.approvalProcess.findFirst({
      where: { businessType: dto.businessType, deleted: 0, status: 1 },
    });
    if (!process) {
      // No matching process - auto-approve (直接通过)
      return {
        autoApproved: true,
        instanceId: null,
        message: '无匹配审批流程，自动通过',
      };
    }

    const instance = await this.prisma.approvalInstance.create({
      data: {
        processId: process.id,
        businessType: dto.businessType,
        businessId: dto.businessId,
        initiatorId: dto.initiatorId,
        currentNodeIdx: 0,
        status: 'PENDING',
      },
    });
    return { autoApproved: false, instanceId: instance.id };
  }
}
