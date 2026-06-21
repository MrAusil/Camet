import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';

export class AnalyticsService {
  async track(data: {
    userId?: number; eventType: string; targetType?: string;
    targetId?: number; metadata?: Record<string, unknown>;
    sessionId?: string; ip?: string; userAgent?: string;
  }): Promise<void> {
    await prisma.analyticsEvent.create({
      data: {
        userId: data.userId,
        eventType: data.eventType as 'service_view' | 'profile_view' | 'search' | 'click' | 'order_placed' | 'application_sent' | 'bookmark_added',
        targetType: data.targetType,
        targetId: data.targetId,
        metadata: (data.metadata ?? {}) as Prisma.InputJsonValue,
        sessionId: data.sessionId,
        ip: data.ip,
        userAgent: data.userAgent,
      },
    });
  }

  async getServiceAnalytics(serviceId: number, userId: number): Promise<unknown> {
    // Verify ownership
    const service = await prisma.service.findFirst({ where: { id: serviceId, ownerId: userId } });
    if (!service) return null;

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [views, clicks, orders, impressions] = await Promise.all([
      prisma.analyticsEvent.count({
        where: { eventType: 'service_view', targetType: 'service', targetId: serviceId, createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.analyticsEvent.count({
        where: { eventType: 'click', targetType: 'service', targetId: serviceId, createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.order.count({ where: { serviceId, createdAt: { gte: thirtyDaysAgo } } }),
      service.impressions,
    ]);

    const conversionRate = views > 0 ? Math.round((orders / views) * 10000) / 100 : 0;

    return {
      serviceId,
      period: '30d',
      metrics: { views, clicks, orders, impressions, conversionRate },
      totals: {
        totalViews: service.views,
        totalOrders: service.ordersCount,
        avgRating: service.ratingAvg,
        ratingCount: service.ratingCount,
      },
    };
  }

  async getProfileAnalytics(userId: number): Promise<unknown> {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [profileViews, serviceViews, totalOrders, reputation] = await Promise.all([
      prisma.analyticsEvent.count({
        where: { eventType: 'profile_view', targetType: 'profile', targetId: userId, createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.analyticsEvent.count({
        where: { eventType: 'service_view', targetType: 'service', createdAt: { gte: thirtyDaysAgo },
          targetId: { in: await prisma.service.findMany({ where: { ownerId: userId }, select: { id: true } }).then((s) => s.map((x) => x.id)) },
        },
      }),
      prisma.order.count({ where: { sellerId: userId, status: 'completed', createdAt: { gte: thirtyDaysAgo } } }),
      prisma.reputationScore.findUnique({ where: { userId } }),
    ]);

    return {
      period: '30d',
      metrics: { profileViews, serviceViews, ordersCompleted: totalOrders },
      reputation: reputation ?? { score: 0, avgRating: 0, ordersCompleted: 0 },
    };
  }
}
