import { prisma } from '../../common/database/index.js';
import { TransactionHelper } from '../../common/database/index.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import type { Prisma, DisputeStatus } from '@prisma/client';

const DISPUTE_TRANSITIONS: Record<string, string[]> = {
  dispute_open: ['under_review', 'dispute_resolved', 'dispute_closed'],
  under_review: ['evidence_requested', 'dispute_resolved', 'escalated'],
  evidence_requested: ['under_review', 'dispute_resolved'],
  escalated: ['dispute_resolved', 'dispute_closed'],
  dispute_resolved: ['dispute_closed'],
  dispute_closed: [],
};

export class DisputeService {
  async open(userId: number, input: {
    orderId: number; reason: string; description?: string;
  }): Promise<unknown> {
    const order = await prisma.order.findFirst({ where: { id: input.orderId } });
    if (!order) throw new NotFoundError('Order');
    if (order.buyerId !== userId && order.sellerId !== userId) {
      throw new ForbiddenError('Not a participant of this order');
    }

    const dispute = await prisma.dispute.create({
      data: {
        orderId: input.orderId,
        openedBy: userId,
        reason: input.reason,
        description: input.description,
        status: 'dispute_open',
      },
    });

    eventBus.emit(EventTypes.DISPUTE_OPENED as EventType, {
      disputeId: dispute.id, orderId: input.orderId, openedBy: userId,
    });

    return dispute;
  }

  async addMessage(disputeId: number, senderId: number, content: string, isAdminNote: boolean = false): Promise<unknown> {
    const dispute = await prisma.dispute.findFirst({ where: { id: disputeId } });
    if (!dispute) throw new NotFoundError('Dispute');

    return prisma.disputeMessage.create({
      data: { disputeId, senderId, content, isAdminNote },
    });
  }

  async submitEvidence(disputeId: number, userId: number, evidence: unknown[]): Promise<unknown> {
    const dispute = await prisma.dispute.findFirst({ where: { id: disputeId } });
    if (!dispute) throw new NotFoundError('Dispute');

    const existingEvidence = (dispute.evidence as unknown[]) ?? [];
    const updated = await prisma.dispute.update({
      where: { id: disputeId },
      data: {
        evidence: [...existingEvidence, ...evidence] as Prisma.InputJsonValue,
      },
    });

    eventBus.emit(EventTypes.DISPUTE_EVIDENCE_SUBMITTED as EventType, { disputeId, userId });
    return updated;
  }

  async transition(disputeId: number, actorId: number, targetStatus: string, options: {
    resolution?: string; resolutionNote?: string; refundAmount?: number;
  } = {}): Promise<unknown> {
    const dispute = await prisma.dispute.findFirst({ where: { id: disputeId } });
    if (!dispute) throw new NotFoundError('Dispute');

    const allowed = DISPUTE_TRANSITIONS[dispute.status] ?? [];
    if (!allowed.includes(targetStatus)) {
      throw new BadRequestError(`Cannot transition from '${dispute.status}' to '${targetStatus}'`);
    }

    const data: Record<string, unknown> = { status: targetStatus };
    if (targetStatus === 'dispute_resolved') {
      data.resolvedAt = new Date();
      data.resolution = options.resolution;
      data.resolutionNote = options.resolutionNote;
      if (options.refundAmount) data.refundAmount = options.refundAmount;
    }
    if (targetStatus === 'escalated') data.escalatedAt = new Date();
    if (targetStatus === 'under_review') data.moderatorId = actorId;

    const updated = await prisma.dispute.update({ where: { id: disputeId }, data });

    const eventMap: Record<string, string> = {
      escalated: EventTypes.DISPUTE_ESCALATED,
      dispute_resolved: EventTypes.DISPUTE_RESOLVED,
      dispute_closed: EventTypes.DISPUTE_CLOSED,
    };
    if (eventMap[targetStatus]) {
      eventBus.emit(eventMap[targetStatus] as EventType, { disputeId, actorId });
    }

    return updated;
  }

  async getByOrder(orderId: number): Promise<unknown[]> {
    return prisma.dispute.findMany({
      where: { orderId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(disputeId: number): Promise<unknown> {
    const dispute = await prisma.dispute.findFirst({
      where: { id: disputeId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        order: { select: { orderNumber: true, buyerId: true, sellerId: true } },
      },
    });
    if (!dispute) throw new NotFoundError('Dispute');
    return dispute;
  }

  async listOpen(status?: string): Promise<unknown[]> {
    const where: Prisma.DisputeWhereInput = {};
    if (status) where.status = status as DisputeStatus;
    else where.status = { in: ['dispute_open', 'under_review', 'evidence_requested', 'escalated'] };
    return prisma.dispute.findMany({ where, orderBy: { createdAt: 'desc' } });
  }
}
