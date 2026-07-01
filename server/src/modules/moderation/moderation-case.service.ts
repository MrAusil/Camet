import { PrismaService } from '../../common/database/index.js';
import { getAuditService } from '../audit/audit.service.js';
import { logger } from '../../common/logging/index.js';
import type { ModerationCaseStatus, ModerationPriority, ModerationEvidenceType } from '@prisma/client';

export interface CreateCaseInput {
  targetType: string;
  targetId: number;
  reportedBy: number;
  category: string;
  title: string;
  description?: string;
  priority?: ModerationPriority;
  tags?: string[];
  reportId?: number;
}

export interface CaseFilters {
  status?: ModerationCaseStatus;
  priority?: ModerationPriority;
  assignedTo?: number;
  category?: string;
  targetType?: string;
  search?: string;
  page?: number;
  limit?: number;
}

function generateCaseNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CASE-${timestamp}-${random}`;
}

function computeQueueScore(priority: ModerationPriority): number {
  const scores: Record<ModerationPriority, number> = {
    emergency: 100,
    critical: 80,
    high: 60,
    normal: 40,
    low: 20,
  };
  return scores[priority] + Date.now() / 1e13; // FIFO within same priority
}

export class ModerationCaseService {
  private db = PrismaService.getInstance().getClient();
  private audit = getAuditService();

  // ─── Case CRUD ─────────────────────────────────────────────────────────────

  async createCase(input: CreateCaseInput): Promise<{
    id: number;
    uuid: string;
    caseNumber: string;
    status: ModerationCaseStatus;
    priority: ModerationPriority;
  }> {
    const caseNumber = generateCaseNumber();

    const moderationCase = await this.db.moderationCase.create({
      data: {
        caseNumber,
        reportId: input.reportId,
        targetType: input.targetType,
        targetId: input.targetId,
        reportedBy: input.reportedBy,
        category: input.category,
        title: input.title,
        description: input.description,
        priority: input.priority ?? 'normal',
        tags: input.tags ?? [],
      },
      select: { id: true, uuid: true, caseNumber: true, status: true, priority: true },
    });

    // Add to priority queue
    await this.db.moderationQueueItem.create({
      data: {
        caseId: moderationCase.id,
        priority: moderationCase.priority,
        score: computeQueueScore(moderationCase.priority),
      },
    });

    logger.info(`Moderation case created: ${caseNumber}`);
    return moderationCase;
  }

  async getCase(caseId: number): Promise<unknown> {
    return this.db.moderationCase.findUniqueOrThrow({
      where: { id: caseId },
      include: {
        reporter: { select: { id: true, email: true, firstName: true, lastName: true } },
        assignee: { select: { id: true, email: true, firstName: true, lastName: true } },
        evidence: { orderBy: { createdAt: 'asc' } },
        notes: {
          orderBy: { createdAt: 'desc' },
          include: { author: { select: { id: true, email: true, firstName: true, lastName: true } } },
        },
        escalations: {
          orderBy: { createdAt: 'desc' },
          include: {
            escalator: { select: { id: true, email: true } },
            escalatee: { select: { id: true, email: true } },
          },
        },
      },
    });
  }

  async listCases(filters: CaseFilters): Promise<{
    items: unknown[];
    total: number;
    page: number;
    limit: number;
    pages: number;
  }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.assignedTo !== undefined ? { assignedTo: filters.assignedTo } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.targetType ? { targetType: filters.targetType } : {}),
      ...(filters.search
        ? {
            OR: [
              { title: { contains: filters.search, mode: 'insensitive' as const } },
              { caseNumber: { contains: filters.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.db.moderationCase.findMany({
        where,
        include: {
          reporter: { select: { id: true, email: true, firstName: true, lastName: true } },
          assignee: { select: { id: true, email: true, firstName: true, lastName: true } },
          _count: { select: { evidence: true, notes: true } },
        },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.db.moderationCase.count({ where }),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  // ─── Case Actions ──────────────────────────────────────────────────────────

  async assignCase(caseId: number, assignedTo: number, actorId?: number): Promise<void> {
    await this.db.moderationCase.update({
      where: { id: caseId },
      data: { assignedTo, status: 'in_review' },
    });

    // Update queue item
    await this.db.moderationQueueItem.updateMany({
      where: { caseId, dequeuedAt: null },
      data: { assignedTo, dequeuedAt: new Date() },
    });

    await this.audit.log({
      actorId,
      action: 'update',
      entityType: 'ModerationCase',
      entityId: caseId,
      description: `Case assigned to user ${assignedTo}`,
    });
  }

  async escalateCase(
    caseId: number,
    reason: string,
    escalatedBy: number,
    escalatedTo?: number,
  ): Promise<void> {
    await this.db.$transaction([
      this.db.moderationCase.update({
        where: { id: caseId },
        data: { status: 'escalated', priority: 'critical', escalatedAt: new Date() },
      }),
      this.db.modeRationEscalation.create({
        data: { caseId, escalatedBy, escalatedTo, reason },
      }),
    ]);

    await this.audit.log({
      actorId: escalatedBy,
      action: 'escalate',
      entityType: 'ModerationCase',
      entityId: caseId,
      description: `Case escalated: ${reason}`,
    });

    logger.warn(`Moderation case escalated: caseId=${caseId}`, { reason, escalatedBy });
  }

  async resolveCase(
    caseId: number,
    resolution: string,
    resolutionCode: string,
    actorId?: number,
  ): Promise<void> {
    await this.db.moderationCase.update({
      where: { id: caseId },
      data: {
        status: 'resolved',
        resolution,
        resolutionCode,
        resolvedAt: new Date(),
      },
    });

    await this.audit.log({
      actorId,
      action: 'resolve',
      entityType: 'ModerationCase',
      entityId: caseId,
      description: `Case resolved: ${resolutionCode}`,
      newState: { resolution, resolutionCode },
    });
  }

  async dismissCase(caseId: number, reason: string, actorId?: number): Promise<void> {
    await this.db.moderationCase.update({
      where: { id: caseId },
      data: { status: 'dismissed', resolution: reason, resolvedAt: new Date() },
    });

    await this.audit.log({
      actorId,
      action: 'reject',
      entityType: 'ModerationCase',
      entityId: caseId,
      description: `Case dismissed: ${reason}`,
    });
  }

  // ─── Notes & Evidence ─────────────────────────────────────────────────────

  async addNote(
    caseId: number,
    authorId: number,
    content: string,
    isInternal: boolean = true,
  ): Promise<void> {
    await this.db.moderatorNote.create({
      data: { caseId, authorId, content, isInternal },
    });
  }

  async addEvidence(
    caseId: number,
    submittedBy: number,
    evidenceType: ModerationEvidenceType,
    content: string,
    fileUrl?: string,
    fileName?: string,
  ): Promise<void> {
    await this.db.moderationEvidence.create({
      data: { caseId, submittedBy, evidenceType, content, fileUrl, fileName },
    });
  }

  // ─── Queue ────────────────────────────────────────────────────────────────

  async getQueue(
    assignedTo?: number,
    limit: number = 50,
  ): Promise<unknown[]> {
    return this.db.moderationQueueItem.findMany({
      where: {
        dequeuedAt: null,
        ...(assignedTo ? { assignedTo } : {}),
      },
      include: {
        case: {
          select: {
            id: true,
            uuid: true,
            caseNumber: true,
            title: true,
            category: true,
            status: true,
            priority: true,
            createdAt: true,
            reporter: { select: { id: true, email: true } },
          },
        },
      },
      orderBy: [{ priority: 'desc' }, { score: 'desc' }],
      take: limit,
    });
  }

  async getStats(): Promise<{
    open: number;
    inReview: number;
    escalated: number;
    resolvedToday: number;
    avgResolutionHours: number;
    byCategory: Array<{ category: string; count: number }>;
    byPriority: Array<{ priority: string; count: number }>;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [open, inReview, escalated, resolvedToday, categoryStats, priorityStats] =
      await Promise.all([
        this.db.moderationCase.count({ where: { status: 'open' } }),
        this.db.moderationCase.count({ where: { status: 'in_review' } }),
        this.db.moderationCase.count({ where: { status: 'escalated' } }),
        this.db.moderationCase.count({ where: { status: 'resolved', resolvedAt: { gte: today } } }),
        this.db.moderationCase.groupBy({
          by: ['category'],
          _count: { category: true },
          where: { status: { in: ['open', 'in_review', 'escalated'] } },
          orderBy: { _count: { category: 'desc' } },
          take: 10,
        }),
        this.db.moderationCase.groupBy({
          by: ['priority'],
          _count: { priority: true },
          where: { status: { in: ['open', 'in_review', 'escalated'] } },
        }),
      ]);

    return {
      open,
      inReview,
      escalated,
      resolvedToday,
      avgResolutionHours: 0, // would be computed from resolvedAt - createdAt in production
      byCategory: categoryStats.map((s) => ({ category: s.category, count: s._count.category })),
      byPriority: priorityStats.map((s) => ({ priority: s.priority, count: s._count.priority })),
    };
  }
}
