import { PrismaService } from '../../common/database/index.js';
import { env } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';
import type { AuditAction } from '@prisma/client';

export interface AuditLogEntry {
  actorId?: number;
  actorType?: string;
  action: AuditAction;
  entityType: string;
  entityId: string | number;
  description?: string;
  previousState?: Record<string, unknown>;
  newState?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}

export interface AuditQueryFilters {
  actorId?: number;
  entityType?: string;
  entityId?: string;
  action?: AuditAction;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export class AuditService {
  private db = PrismaService.getInstance().getClient();
  private enabled = env.AUDIT_LOG_ENABLED;

  // ─── Write ─────────────────────────────────────────────────────────────────

  async log(entry: AuditLogEntry): Promise<void> {
    if (!this.enabled) return;

    try {
      await this.db.auditLog.create({
        data: {
          actorId: entry.actorId,
          actorType: entry.actorType ?? 'user',
          action: entry.action,
          entityType: entry.entityType,
          entityId: String(entry.entityId),
          description: entry.description,
          previousState: entry.previousState as never,
          newState: entry.newState as never,
          ipAddress: entry.ipAddress,
          userAgent: entry.userAgent,
          requestId: entry.requestId,
          sessionId: entry.sessionId,
          metadata: entry.metadata as never ?? {},
        },
      });
    } catch (err) {
      // Audit failures must never crash the application
      logger.error('Audit log write failed', { error: err, entry });
    }
  }

  async logBatch(entries: AuditLogEntry[]): Promise<void> {
    if (!this.enabled || entries.length === 0) return;

    try {
      await this.db.auditLog.createMany({
        data: entries.map((entry) => ({
          actorId: entry.actorId,
          actorType: entry.actorType ?? 'user',
          action: entry.action,
          entityType: entry.entityType,
          entityId: String(entry.entityId),
          description: entry.description,
          previousState: entry.previousState as never,
          newState: entry.newState as never,
          ipAddress: entry.ipAddress,
          userAgent: entry.userAgent,
          requestId: entry.requestId,
          sessionId: entry.sessionId,
          metadata: (entry.metadata as never) ?? {},
        })),
      });
    } catch (err) {
      logger.error('Audit batch log write failed', { error: err });
    }
  }

  // ─── Query ─────────────────────────────────────────────────────────────────

  async query(filters: AuditQueryFilters): Promise<{
    items: Array<{
      id: number;
      uuid: string;
      actorId: number | null;
      actorType: string;
      action: AuditAction;
      entityType: string;
      entityId: string;
      description: string | null;
      ipAddress: string | null;
      createdAt: Date;
    }>;
    total: number;
    page: number;
    limit: number;
    pages: number;
  }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 50, 200);
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.actorId ? { actorId: filters.actorId } : {}),
      ...(filters.entityType ? { entityType: filters.entityType } : {}),
      ...(filters.entityId ? { entityId: String(filters.entityId) } : {}),
      ...(filters.action ? { action: filters.action } : {}),
      ...(filters.startDate || filters.endDate
        ? {
            createdAt: {
              ...(filters.startDate ? { gte: filters.startDate } : {}),
              ...(filters.endDate ? { lte: filters.endDate } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.db.auditLog.findMany({
        where,
        select: {
          id: true,
          uuid: true,
          actorId: true,
          actorType: true,
          action: true,
          entityType: true,
          entityId: true,
          description: true,
          ipAddress: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.auditLog.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  async getByEntity(entityType: string, entityId: string | number): Promise<Array<{
    id: number;
    uuid: string;
    actorId: number | null;
    action: AuditAction;
    description: string | null;
    previousState: unknown;
    newState: unknown;
    ipAddress: string | null;
    createdAt: Date;
  }>> {
    return this.db.auditLog.findMany({
      where: { entityType, entityId: String(entityId) },
      select: {
        id: true,
        uuid: true,
        actorId: true,
        action: true,
        description: true,
        previousState: true,
        newState: true,
        ipAddress: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getStats(): Promise<{
    total: number;
    byAction: Array<{ action: AuditAction; count: number }>;
    todayCount: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, todayCount, actionStats] = await Promise.all([
      this.db.auditLog.count(),
      this.db.auditLog.count({ where: { createdAt: { gte: today } } }),
      this.db.auditLog.groupBy({
        by: ['action'],
        _count: { action: true },
        orderBy: { _count: { action: 'desc' } },
        take: 20,
      }),
    ]);

    return {
      total,
      byAction: actionStats.map((s) => ({ action: s.action, count: s._count.action })),
      todayCount,
    };
  }
}

// ─── Singleton instance ───────────────────────────────────────────────────────
let auditServiceInstance: AuditService | null = null;

export function getAuditService(): AuditService {
  if (!auditServiceInstance) {
    auditServiceInstance = new AuditService();
  }
  return auditServiceInstance;
}
