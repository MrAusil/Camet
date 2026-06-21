import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import type { PaginationMeta } from '../../common/types/index.js';
import { PaginationHelper } from '../../common/utils/index.js';

export class ActivityFeedService {
  async createItem(userId: number, data: {
    eventType: string; title: string; message?: string;
    targetType?: string; targetId?: number; metadata?: Record<string, unknown>;
  }): Promise<void> {
    await prisma.activityFeedItem.create({
      data: {
        userId,
        eventType: data.eventType as 'service_published' | 'order_completed' | 'review_received' | 'startup_created' | 'application_submitted' | 'achievement_earned',
        title: data.title,
        message: data.message,
        targetType: data.targetType,
        targetId: data.targetId,
        metadata: (data.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  async getMyFeed(userId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where = { userId };
    const [data, total] = await Promise.all([
      prisma.activityFeedItem.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.activityFeedItem.count({ where }),
    ]);
    return { data, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  async getGlobalFeed(page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const [data, total] = await Promise.all([
      prisma.activityFeedItem.findMany({
        skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } },
      }),
      prisma.activityFeedItem.count(),
    ]);
    return { data, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  async markRead(userId: number, itemId?: number): Promise<void> {
    if (itemId) {
      await prisma.activityFeedItem.updateMany({ where: { id: itemId, userId }, data: { isRead: true } });
    } else {
      await prisma.activityFeedItem.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
    }
  }
}
