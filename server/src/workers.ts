import 'reflect-metadata';
import { queueManager, QUEUE_NAMES } from './common/jobs/index.js';
import { logger } from './common/logging/index.js';
import { PrismaService } from './common/database/index.js';
import { RankingService } from './modules/ranking/ranking.service.js';
import { RecommendationsService } from './modules/recommendations/recommendations.service.js';
import { getWarehouseService } from './modules/analytics-warehouse/warehouse.service.js';
import type {
  NotificationJobData,
  EmailJobData,
  RecommendationJobData,
  AnalyticsJobData,
  RankingUpdateJobData,
  WarehouseIngestJobData,
  DataExportJobData,
} from './common/jobs/queue-manager.js';

const rankingService = new RankingService();
const recommendationsService = new RecommendationsService();
const warehouse = getWarehouseService();

// ─── Notification Worker ──────────────────────────────────────────────────────

const notificationWorker = queueManager.createWorker<NotificationJobData>(
  QUEUE_NAMES.NOTIFICATIONS,
  async (job) => {
    const { userId, type, title, body, actionUrl } = job.data;
    const db = PrismaService.getInstance().client;

    await db.notification.create({
      data: {
        userId,
        type: type as never,
        title,
        body,
        actionUrl,
        metadata: (job.data.metadata ?? {}) as never,
      },
    });

    logger.debug(`Notification created: userId=${userId} type=${type}`);
  },
  10,
);

// ─── Email Worker ─────────────────────────────────────────────────────────────

const emailWorker = queueManager.createWorker<EmailJobData>(
  QUEUE_NAMES.EMAILS,
  async (job) => {
    const { to, subject, template } = job.data;
    // Email sending is provider-agnostic — architecture only
    logger.info(`Email queued: to=${to} subject=${subject} template=${template}`);
    // In production: send via SES, Resend, or Sendgrid here
  },
  5,
);

// ─── Ranking Update Worker ────────────────────────────────────────────────────

const rankingWorker = queueManager.createWorker<RankingUpdateJobData>(
  QUEUE_NAMES.RANKING_UPDATES,
  async (job) => {
    const { entityType, entityId, campusId, fullRecompute } = job.data;

    if (fullRecompute && entityType === 'service') {
      await rankingService.recomputeAllServices(campusId);
    } else if (entityType === 'service' && entityId) {
      await rankingService.recomputeService(entityId, campusId);
    }

    logger.debug(`Ranking updated: ${entityType}#${entityId ?? 'all'}`);
  },
  3,
);

// ─── Recommendation Worker ────────────────────────────────────────────────────

const recommendationWorker = queueManager.createWorker<RecommendationJobData>(
  QUEUE_NAMES.RECOMMENDATIONS,
  async (job) => {
    const { userId, force } = job.data;

    if (force) {
      await recommendationsService.invalidateUserCache(userId);
    }

    await Promise.allSettled([
      recommendationsService.recommendServices(userId),
      recommendationsService.recommendFreelancers(userId),
    ]);

    logger.debug(`Recommendations updated: userId=${userId}`);
  },
  3,
);

// ─── Analytics Worker ─────────────────────────────────────────────────────────

const analyticsWorker = queueManager.createWorker<AnalyticsJobData>(
  QUEUE_NAMES.ANALYTICS,
  async (job) => {
    warehouse.track({
      eventType: job.data.eventType,
      userId: job.data.userId,
      campusId: job.data.campusId,
      entityType: job.data.entityType,
      entityId: job.data.entityId,
      properties: job.data.properties,
    });
  },
  5,
);

// ─── Warehouse Ingest Worker ──────────────────────────────────────────────────

const warehouseWorker = queueManager.createWorker<WarehouseIngestJobData>(
  QUEUE_NAMES.WAREHOUSE_INGEST,
  async (job) => {
    for (const event of job.data.events) {
      warehouse.track(event);
    }
    await warehouse.flush();
    logger.debug(`Warehouse batch ingested: batchId=${job.data.batchId} count=${job.data.events.length}`);
  },
  2,
);

// ─── Data Export Worker ───────────────────────────────────────────────────────

const dataExportWorker = queueManager.createWorker<DataExportJobData>(
  QUEUE_NAMES.DATA_EXPORTS,
  async (job) => {
    const { complianceRequestId, userId, requestType } = job.data;
    const db = PrismaService.getInstance().client;

    logger.info(`Processing data export: requestId=${complianceRequestId} userId=${userId} type=${requestType}`);

    // Architecture: export pipeline would generate JSON/CSV of user data
    // and upload to S3, then update complianceRequest.exportUrl
    await db.complianceRequest.update({
      where: { id: complianceRequestId },
      data: {
        status: 'processing',
      },
    });

    // Simulate processing (in production: generate, upload, update)
    logger.info(`Data export queued for processing: userId=${userId} type=${requestType}`);
  },
  1,
);

// ─── Compliance Worker ────────────────────────────────────────────────────────

const complianceWorker = queueManager.createWorker(
  QUEUE_NAMES.COMPLIANCE,
  async (job) => {
    logger.info(`Compliance job: ${job.name}`, { data: job.data });
    // Architecture: route to appropriate handler based on requestType
  },
  2,
);

// ─── Graceful Shutdown ────────────────────────────────────────────────────────

// Collect all workers to keep them alive and avoid noUnusedLocals errors
const allWorkers = [
  notificationWorker,
  emailWorker,
  rankingWorker,
  recommendationWorker,
  analyticsWorker,
  warehouseWorker,
  dataExportWorker,
  complianceWorker,
];

async function shutdown(): Promise<void> {
  logger.info('Worker server shutting down...');
  await warehouse.flush();
  await queueManager.closeAll();
  await PrismaService.getInstance().disconnect();
  logger.info('Worker server shutdown complete');
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

logger.info('CAMET Worker Server started', {
  workers: allWorkers.map((w) => w.name),
});
