import { PrismaService } from '../../common/database/index.js';
import { env } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';
import { v4 as uuidv4 } from 'uuid';

export interface WarehouseEventInput {
  eventType: string;
  userId?: number;
  campusId?: number;
  entityType?: string;
  entityId?: number;
  properties?: Record<string, unknown>;
  sessionId?: string;
  ipAddress?: string;
}

export class AnalyticsWarehouseService {
  private db = PrismaService.getInstance().getClient();
  private buffer: WarehouseEventInput[] = [];
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private batchSize = env.WAREHOUSE_BATCH_SIZE;
  private flushInterval = env.WAREHOUSE_FLUSH_INTERVAL_MS;

  // ─── Event Ingestion ───────────────────────────────────────────────────────

  track(event: WarehouseEventInput): void {
    this.buffer.push(event);

    if (this.buffer.length >= this.batchSize) {
      void this.flush();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => {
        void this.flush();
      }, this.flushInterval);
    }
  }

  async flush(): Promise<number> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.buffer.length === 0) return 0;

    const batch = this.buffer.splice(0, this.batchSize);
    const batchId = uuidv4();

    try {
      await this.db.warehouseEvent.createMany({
        data: batch.map((e) => ({
          eventType: e.eventType,
          userId: e.userId,
          campusId: e.campusId,
          entityType: e.entityType,
          entityId: e.entityId,
          properties: (e.properties ?? {}) as never,
          sessionId: e.sessionId,
          ipAddress: e.ipAddress,
          batchId,
          processedAt: new Date(),
        })),
      });

      logger.debug(`Warehouse: flushed ${batch.length} events (batch=${batchId})`);
      return batch.length;
    } catch (err) {
      logger.error('Warehouse event flush failed', { error: err, batchId });
      // Re-queue failed events
      this.buffer.unshift(...batch);
      return 0;
    }
  }

  // ─── Daily Snapshot ───────────────────────────────────────────────────────

  async generateDailySnapshot(date: Date = new Date()): Promise<void> {
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);

    const nextDay = new Date(dateOnly);
    nextDay.setDate(nextDay.getDate() + 1);

    const [
      totalUsers, newUsers, activeUsers,
      totalServices, newServices,
      totalOrders, newOrders, completedOrders,
      gmvResult,
      totalSubs, newSubs,
      totalBoosts, boostRev,
      totalReferrals, convertedReferrals,
      totalCampuses, totalStartups, totalApplications, totalMessages,
    ] = await Promise.all([
      this.db.user.count(),
      this.db.user.count({ where: { createdAt: { gte: dateOnly, lt: nextDay } } }),
      this.db.user.count({ where: { updatedAt: { gte: dateOnly } } }),
      this.db.service.count(),
      this.db.service.count({ where: { createdAt: { gte: dateOnly, lt: nextDay } } }),
      this.db.order.count(),
      this.db.order.count({ where: { createdAt: { gte: dateOnly, lt: nextDay } } }),
      this.db.order.count({ where: { status: 'completed', updatedAt: { gte: dateOnly, lt: nextDay } } }),
      this.db.order.aggregate({ where: { status: 'completed' }, _sum: { totalAmount: true, platformFee: true } }),
      this.db.subscription.count(),
      this.db.subscription.count({ where: { createdAt: { gte: dateOnly, lt: nextDay } } }),
      this.db.boost.count(),
      this.db.boost.aggregate({ where: { status: 'completed' }, _sum: { cost: true } }),
      this.db.referral.count(),
      this.db.referral.count({ where: { status: 'converted' } }),
      this.db.college.count(),
      this.db.startup.count(),
      this.db.startupApplication.count(),
      this.db.message.count(),
    ]);

    const gmv = Number(gmvResult._sum.totalAmount ?? 0);
    const platformRevenue = Number(gmvResult._sum.platformFee ?? 0);
    const boostRevenue = Number(boostRev._sum.cost ?? 0);

    // Marketplace health: composite score out of 100
    const completionRate = totalOrders > 0 ? completedOrders / totalOrders : 0;
    const marketplaceHealthScore = Math.min(100, completionRate * 60 + Math.min(gmv / 100000, 20) + Math.min(totalUsers / 1000, 20));

    await this.db.warehouseSnapshot.upsert({
      where: { date: dateOnly },
      create: {
        date: dateOnly,
        totalUsers, newUsers, activeUsers,
        totalServices, newServices,
        totalOrders, newOrders, completedOrders,
        gmv, platformRevenue,
        totalSubscriptions: totalSubs, newSubscriptions: newSubs, churnedSubscriptions: 0,
        totalBoosts, boostRevenue,
        totalReferrals, convertedReferrals,
        totalCampuses, activeCampuses: totalCampuses,
        totalStartups, totalApplications, totalMessages,
        marketplaceHealthScore,
      },
      update: {
        totalUsers, newUsers, activeUsers,
        totalServices, newServices,
        totalOrders, newOrders, completedOrders,
        gmv, platformRevenue,
        totalSubscriptions: totalSubs, newSubscriptions: newSubs,
        totalBoosts, boostRevenue,
        totalReferrals, convertedReferrals,
        totalCampuses, activeCampuses: totalCampuses,
        totalStartups, totalApplications, totalMessages,
        marketplaceHealthScore,
      },
    });

    logger.info(`Warehouse snapshot generated for ${dateOnly.toISOString().slice(0, 10)}`);
  }

  // ─── Query ────────────────────────────────────────────────────────────────

  async getSnapshots(days: number = 30): Promise<unknown[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    return this.db.warehouseSnapshot.findMany({
      where: { date: { gte: since } },
      orderBy: { date: 'asc' },
    });
  }

  async getEventStats(eventType: string, days: number = 7): Promise<{
    total: number;
    byDay: Array<{ date: string; count: number }>;
  }> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const total = await this.db.warehouseEvent.count({
      where: { eventType, createdAt: { gte: since } },
    });

    // Approximate daily counts with groupBy
    const events = await this.db.warehouseEvent.findMany({
      where: { eventType, createdAt: { gte: since } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const byDay: Record<string, number> = {};
    for (const e of events) {
      const day = e.createdAt.toISOString().slice(0, 10);
      byDay[day] = (byDay[day] ?? 0) + 1;
    }

    return {
      total,
      byDay: Object.entries(byDay).map(([date, count]) => ({ date, count })),
    };
  }

  async getLatestSnapshot(): Promise<unknown> {
    return this.db.warehouseSnapshot.findFirst({ orderBy: { date: 'desc' } });
  }
}

// ─── Singleton ────────────────────────────────────────────────────────────────
let warehouseInstance: AnalyticsWarehouseService | null = null;

export function getWarehouseService(): AnalyticsWarehouseService {
  if (!warehouseInstance) {
    warehouseInstance = new AnalyticsWarehouseService();
  }
  return warehouseInstance;
}
