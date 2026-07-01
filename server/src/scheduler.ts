import cron from 'node-cron';
import { logger } from './common/logging/index.js';
import { queueManager, QUEUE_NAMES } from './common/jobs/index.js';
import { getWarehouseService } from './modules/analytics-warehouse/warehouse.service.js';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from './common/database/index.js';

const warehouse = getWarehouseService();

export function initScheduler(): void {
  // Daily warehouse snapshot — runs at 00:05 UTC
  cron.schedule('5 0 * * *', async () => {
    logger.info('[Scheduler] Generating daily warehouse snapshot');
    try {
      await warehouse.generateDailySnapshot();
      logger.info('[Scheduler] Daily warehouse snapshot complete');
    } catch (err) {
      logger.error('[Scheduler] Daily snapshot failed', { error: err });
    }
  });

  // Full ranking recompute — runs at 02:00 UTC daily
  cron.schedule('0 2 * * *', async () => {
    logger.info('[Scheduler] Queuing full ranking recompute');
    await queueManager.addJob(QUEUE_NAMES.RANKING_UPDATES, 'ranking.full_recompute', {
      entityType: 'service',
      fullRecompute: true,
    });
  });

  // Flush warehouse buffer — every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    const flushed = await warehouse.flush();
    if (flushed > 0) {
      logger.debug(`[Scheduler] Warehouse flush: ${flushed} events`);
    }
  });

  // Subscription expiry check — hourly
  cron.schedule('0 * * * *', async () => {
    logger.info('[Scheduler] Checking subscription expiry');
    try {
      const db = PrismaService.getInstance().getClient();
      const expired = await db.subscription.findMany({
        where: {
          status: 'active',
          expiresAt: { lte: new Date() },
        },
        select: { id: true, userId: true, plan: true },
        take: 500,
      });

      for (const sub of expired) {
        await db.subscription.update({
          where: { id: sub.id },
          data: { status: 'expired' },
        });
      }

      if (expired.length > 0) {
        logger.info(`[Scheduler] Expired ${expired.length} subscriptions`);
      }
    } catch (err) {
      logger.error('[Scheduler] Subscription expiry check failed', { error: err });
    }
  });

  // Boost expiry check — every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    try {
      const db = PrismaService.getInstance().getClient();
      await db.boost.updateMany({
        where: {
          status: 'active',
          endsAt: { lte: new Date() },
        },
        data: { status: 'completed' },
      });
    } catch (err) {
      logger.error('[Scheduler] Boost expiry check failed', { error: err });
    }
  });

  // Recommendation warm-up — once per day at 03:00 UTC
  cron.schedule('0 3 * * *', async () => {
    logger.info('[Scheduler] Warming recommendation cache for active users');
    try {
      const db = PrismaService.getInstance().getClient();
      const activeUsers = await db.user.findMany({
        where: { status: 'active' },
        select: { id: true },
        orderBy: { updatedAt: 'desc' },
        take: 1000,
      });

      const jobs = activeUsers.map((u) => ({
        name: 'recommendation.warm',
        data: { userId: u.id, force: false },
      }));

      await queueManager.addBulkJobs(QUEUE_NAMES.RECOMMENDATIONS, jobs);
      logger.info(`[Scheduler] Queued ${jobs.length} recommendation jobs`);
    } catch (err) {
      logger.error('[Scheduler] Recommendation warm-up failed', { error: err });
    }
  });

  // Escrow auto-release — hourly
  cron.schedule('15 * * * *', async () => {
    try {
      const db = PrismaService.getInstance().getClient();
      const releasable = await db.escrow.findMany({
        where: {
          status: 'locked',
          autoReleasedAt: { lte: new Date() },
        },
        select: { id: true, orderId: true },
        take: 100,
      });

      for (const escrow of releasable) {
        await queueManager.addJob(QUEUE_NAMES.ESCROW_RELEASES, 'escrow.auto_release', {
          escrowId: escrow.id,
          orderId: escrow.orderId,
          releaseType: 'auto',
        });
      }

      if (releasable.length > 0) {
        logger.info(`[Scheduler] Queued ${releasable.length} escrow auto-releases`);
      }
    } catch (err) {
      logger.error('[Scheduler] Escrow auto-release check failed', { error: err });
    }
  });

  // Campus analytics snapshots — daily at 01:00 UTC
  cron.schedule('0 1 * * *', async () => {
    logger.info('[Scheduler] Generating campus analytics snapshots');
    try {
      const db = PrismaService.getInstance().getClient();
      const campuses = await db.college.findMany({
        where: { status: 'active' },
        select: { id: true },
      });

      // Queue via warehouse for each campus
      for (const campus of campuses) {
        await queueManager.addDelayedJob(
          QUEUE_NAMES.ANALYTICS,
          'campus.snapshot',
          { eventType: 'campus.snapshot', campusId: campus.id, properties: {} },
          Math.random() * 60000, // Stagger by up to 1 minute
        );
      }
    } catch (err) {
      logger.error('[Scheduler] Campus analytics scheduling failed', { error: err });
    }
  });

  logger.info('Cron scheduler initialized (7 jobs)');
}
