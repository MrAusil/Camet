import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { DomainEvent } from '../../common/events/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

export class ActivityStreamService {
  /** Record an activity event */
  async record(data: {
    userId: number; eventType: string; message: string;
    targetType?: string; targetId?: number; metadata?: Record<string, unknown>;
    isPublic?: boolean;
  }): Promise<unknown> {
    return prisma.activityFeedItem.create({
      data: {
        userId: data.userId,
        eventType: data.eventType as unknown as Prisma.EnumFeedEventTypeFieldUpdateOperationsInput['set'] & string,
        title: data.message,
        message: data.message,
        targetType: data.targetType,
        targetId: data.targetId,
        metadata: (data.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  /** Get user activity stream */
  async getUserStream(userId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.ActivityFeedItemWhereInput = { userId };
    const [items, total] = await Promise.all([
      prisma.activityFeedItem.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
      }),
      prisma.activityFeedItem.count({ where }),
    ]);
    return { data: items, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Get campus activity stream */
  async getCampusStream(campusId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.ActivityFeedItemWhereInput = {
      user: { profile: { collegeId: campusId } },
    };
    const [items, total] = await Promise.all([
      prisma.activityFeedItem.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
      }),
      prisma.activityFeedItem.count({ where }),
    ]);
    return { data: items, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Get global activity stream */
  async getGlobalStream(page: number = 1, limit: number = 20, eventType?: string): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.ActivityFeedItemWhereInput = {};
    if (eventType) where.eventType = eventType as Prisma.EnumFeedEventTypeFilter;

    const [items, total] = await Promise.all([
      prisma.activityFeedItem.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uuid: true, profile: { select: { displayName: true, avatar: true, username: true } } } } },
      }),
      prisma.activityFeedItem.count({ where }),
    ]);
    return { data: items, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Aggregate event counts per type (last 30 days) */
  async getStats(userId?: number): Promise<unknown> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const where: Prisma.ActivityFeedItemWhereInput = {
      createdAt: { gte: thirtyDaysAgo },
      ...(userId ? { userId } : {}),
    };
    const groups = await prisma.activityFeedItem.groupBy({
      by: ['eventType'],
      where,
      _count: { id: true },
    });
    return groups.map((g) => ({ eventType: g.eventType, count: g._count.id }));
  }

  /** Register domain event listeners to auto-record activity */
  registerEventListeners(): void {
    eventBus.on(EventTypes.SERVICE_PUBLISHED, (event: DomainEvent<unknown>) => {
      const p = event.payload as { serviceId?: number; userId?: number } | undefined;
      if (p?.userId) void this.record({ userId: p.userId, eventType: 'service_published', message: 'Published a new service', targetType: 'service', targetId: p.serviceId });
    });
    eventBus.on(EventTypes.ORDER_COMPLETED, (event: DomainEvent<unknown>) => {
      const p = event.payload as { orderId?: number; userId?: number } | undefined;
      if (p?.userId) void this.record({ userId: p.userId, eventType: 'order_completed', message: 'Completed an order', targetType: 'order', targetId: p.orderId });
    });
    eventBus.on(EventTypes.REVIEW_CREATED, (event: DomainEvent<unknown>) => {
      const p = event.payload as { reviewId?: number; reviewerId?: number } | undefined;
      if (p?.reviewerId) void this.record({ userId: p.reviewerId, eventType: 'review_received', message: 'Received a review', targetType: 'review', targetId: p.reviewId });
    });
    eventBus.on(EventTypes.STARTUP_CREATED, (event: DomainEvent<unknown>) => {
      const p = event.payload as { projectId?: number; userId?: number } | undefined;
      if (p?.userId) void this.record({ userId: p.userId, eventType: 'startup_created', message: 'Created a startup project', targetType: 'startup', targetId: p.projectId });
    });
    eventBus.on(EventTypes.TEAM_CHANNEL_CREATED, (event: DomainEvent<unknown>) => {
      const p = event.payload as { channelId?: number; projectId?: number } | undefined;
      if (p?.channelId) void this.record({ userId: 0, eventType: 'achievement_earned', message: 'New team channel created', targetType: 'channel', targetId: p.channelId, metadata: { projectId: p.projectId } });
    });
  }
}
