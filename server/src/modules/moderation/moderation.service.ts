import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError, BadRequestError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

/** Keywords that trigger auto-flagging (expandable) */
const FLAGGED_KEYWORDS = [
  'spam', 'scam', 'fraud', 'phishing',
];

export class ModerationService {
  /** Submit a report */
  async createReport(reporterId: number, input: {
    targetType: string; targetId: number; reason: string; description?: string;
  }): Promise<unknown> {
    // Validate target type
    if (!['message', 'conversation', 'user', 'service'].includes(input.targetType)) {
      throw new BadRequestError('Invalid target type');
    }

    const report = await prisma.moderationReport.create({
      data: {
        reporterId,
        targetType: input.targetType,
        targetId: input.targetId,
        reason: input.reason,
        description: input.description,
      },
    });

    eventBus.emit(EventTypes.REPORT_CREATED, { reportId: report.id, targetType: input.targetType, targetId: input.targetId });
    return report;
  }

  /** List reports (admin only) */
  async listReports(page: number = 1, limit: number = 20, status?: string): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.ModerationReportWhereInput = {};
    if (status) where.status = status as 'pending' | 'reviewing' | 'resolved' | 'dismissed';

    const [reports, total] = await Promise.all([
      prisma.moderationReport.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: { select: { uuid: true, profile: { select: { displayName: true } } } },
          resolver: { select: { uuid: true, profile: { select: { displayName: true } } } },
          _count: { select: { actions: true } },
        },
      }),
      prisma.moderationReport.count({ where }),
    ]);
    return { data: reports, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Get a single report with actions */
  async getReport(id: number): Promise<unknown> {
    const report = await prisma.moderationReport.findFirst({
      where: { id },
      include: {
        reporter: { select: { uuid: true, profile: { select: { displayName: true } } } },
        resolver: { select: { uuid: true, profile: { select: { displayName: true } } } },
        actions: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { profile: { select: { displayName: true } } } } } },
      },
    });
    if (!report) throw new NotFoundError('Report');
    return report;
  }

  /** Resolve a report (admin only) */
  async resolveReport(reportId: number, adminId: number, input: {
    status: 'resolved' | 'dismissed'; resolution: string; action?: string;
  }): Promise<unknown> {
    const report = await prisma.moderationReport.findFirst({ where: { id: reportId } });
    if (!report) throw new NotFoundError('Report');
    if (report.status === 'resolved' || report.status === 'dismissed') {
      throw new BadRequestError('Report is already closed');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const r = await tx.moderationReport.update({
        where: { id: reportId },
        data: {
          status: input.status,
          resolvedBy: adminId,
          resolvedAt: new Date(),
          resolution: input.resolution,
        },
      });

      if (input.action) {
        await tx.moderationAction.create({
          data: { reportId, actorId: adminId, action: input.action, note: input.resolution },
        });
      }

      return r;
    });

    eventBus.emit(EventTypes.REPORT_RESOLVED, { reportId, status: input.status });
    return updated;
  }

  /** Check message content for flagged keywords (hook for future AI moderation) */
  scanContent(content: string): { flagged: boolean; keywords: string[] } {
    const lower = content.toLowerCase();
    const found = FLAGGED_KEYWORDS.filter((kw) => lower.includes(kw));
    return { flagged: found.length > 0, keywords: found };
  }

  /** Get my reports */
  async getMyReports(userId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.ModerationReportWhereInput = { reporterId: userId };
    const [reports, total] = await Promise.all([
      prisma.moderationReport.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, uuid: true, targetType: true, targetId: true, reason: true, status: true, createdAt: true },
      }),
      prisma.moderationReport.count({ where }),
    ]);
    return { data: reports, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }
}
