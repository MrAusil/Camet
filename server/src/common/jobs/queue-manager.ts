import { Queue, Worker, QueueEvents, type ConnectionOptions, type JobsOptions } from 'bullmq';
import { env } from '../config/index.js';
import { logger } from '../logging/index.js';

// ─── Queue Names ─────────────────────────────────────────────────────────────
export const QUEUE_NAMES = {
  NOTIFICATIONS: 'camet:notifications',
  EMAILS: 'camet:emails',
  WEBHOOKS: 'camet:webhooks',
  RECOMMENDATIONS: 'camet:recommendations',
  ANALYTICS: 'camet:analytics',
  REPORTS: 'camet:reports',
  SEARCH_INDEXING: 'camet:search-indexing',
  FRAUD_CHECKS: 'camet:fraud-checks',
  SUBSCRIPTION_RENEWALS: 'camet:subscription-renewals',
  ESCROW_RELEASES: 'camet:escrow-releases',
  DATA_EXPORTS: 'camet:data-exports',
  RANKING_UPDATES: 'camet:ranking-updates',
  WAREHOUSE_INGEST: 'camet:warehouse-ingest',
  COMPLIANCE: 'camet:compliance',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

// ─── Redis Connection ─────────────────────────────────────────────────────────
const redisConnection: ConnectionOptions = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,
  db: env.QUEUE_REDIS_DB,
  lazyConnect: true,
  maxRetriesPerRequest: null, // Required by BullMQ
};

// ─── Default Job Options ──────────────────────────────────────────────────────
const defaultJobOptions: JobsOptions = {
  attempts: env.QUEUE_DEFAULT_ATTEMPTS,
  backoff: {
    type: 'exponential',
    delay: 1000,
  },
  removeOnComplete: { count: 1000, age: 24 * 3600 },
  removeOnFail: { count: 5000, age: 7 * 24 * 3600 },
};

// ─── Priority Queue Options ───────────────────────────────────────────────────
const priorityJobOptions: JobsOptions = {
  ...defaultJobOptions,
  priority: 1,
};

// ─── Queue Manager ────────────────────────────────────────────────────────────
class QueueManager {
  private queues = new Map<QueueName, Queue>();
  private queueEvents = new Map<QueueName, QueueEvents>();

  getQueue(name: QueueName): Queue {
    if (!this.queues.has(name)) {
      const queue = new Queue(name, {
        connection: redisConnection,
        defaultJobOptions,
      });

      queue.on('error', (err) => {
        logger.error(`Queue error [${name}]`, { error: err.message });
      });

      this.queues.set(name, queue);
      logger.debug(`Queue initialized: ${name}`);
    }

    return this.queues.get(name)!;
  }

  getQueueEvents(name: QueueName): QueueEvents {
    if (!this.queueEvents.has(name)) {
      const queueEvents = new QueueEvents(name, { connection: redisConnection });

      queueEvents.on('completed', ({ jobId }) => {
        logger.debug(`Job completed [${name}] jobId=${jobId}`);
      });

      queueEvents.on('failed', ({ jobId, failedReason }) => {
        logger.warn(`Job failed [${name}] jobId=${jobId}`, { reason: failedReason });
      });

      this.queueEvents.set(name, queueEvents);
    }

    return this.queueEvents.get(name)!;
  }

  async addJob<T>(
    queueName: QueueName,
    jobName: string,
    data: T,
    options?: JobsOptions,
  ): Promise<string> {
    const queue = this.getQueue(queueName);
    const job = await queue.add(jobName, data, { ...defaultJobOptions, ...options });
    logger.debug(`Job queued [${queueName}] ${jobName}`, { jobId: job.id });
    return job.id ?? '';
  }

  async addPriorityJob<T>(
    queueName: QueueName,
    jobName: string,
    data: T,
    priority: number = 1,
  ): Promise<string> {
    return this.addJob(queueName, jobName, data, { ...priorityJobOptions, priority });
  }

  async addDelayedJob<T>(
    queueName: QueueName,
    jobName: string,
    data: T,
    delayMs: number,
  ): Promise<string> {
    return this.addJob(queueName, jobName, data, { delay: delayMs });
  }

  async addBulkJobs<T>(
    queueName: QueueName,
    jobs: Array<{ name: string; data: T; opts?: JobsOptions }>,
  ): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.addBulk(
      jobs.map((j) => ({ name: j.name, data: j.data, opts: { ...defaultJobOptions, ...j.opts } })),
    );
    logger.debug(`Bulk jobs queued [${queueName}] count=${jobs.length}`);
  }

  async getQueueStats(queueName: QueueName): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
    paused: number;
  }> {
    const queue = this.getQueue(queueName);
    const counts = await queue.getJobCounts(
      'waiting',
      'active',
      'completed',
      'failed',
      'delayed',
      'paused',
    );
    return {
      waiting: counts.waiting ?? 0,
      active: counts.active ?? 0,
      completed: counts.completed ?? 0,
      failed: counts.failed ?? 0,
      delayed: counts.delayed ?? 0,
      paused: counts.paused ?? 0,
    };
  }

  async pauseQueue(queueName: QueueName): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.pause();
    logger.warn(`Queue paused: ${queueName}`);
  }

  async resumeQueue(queueName: QueueName): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.resume();
    logger.info(`Queue resumed: ${queueName}`);
  }

  async drainQueue(queueName: QueueName): Promise<void> {
    const queue = this.getQueue(queueName);
    await queue.drain();
    logger.info(`Queue drained: ${queueName}`);
  }

  createWorker<T>(
    queueName: QueueName,
    processor: (job: { id?: string; name: string; data: T }) => Promise<unknown>,
    concurrency: number = env.BULLMQ_CONCURRENCY,
  ): Worker {
    const worker = new Worker(
      queueName,
      async (job) => {
        return processor(job as { id?: string; name: string; data: T });
      },
      {
        connection: redisConnection,
        concurrency,
        removeOnComplete: { count: 1000 },
        removeOnFail: { count: 5000 },
      },
    );

    worker.on('completed', (job) => {
      logger.debug(`Worker completed [${queueName}] job=${job.name}`, { jobId: job.id });
    });

    worker.on('failed', (job, err) => {
      logger.error(`Worker failed [${queueName}] job=${job?.name}`, {
        jobId: job?.id,
        error: err.message,
        attempts: job?.attemptsMade,
      });
    });

    worker.on('error', (err) => {
      logger.error(`Worker error [${queueName}]`, { error: err.message });
    });

    logger.info(`Worker started [${queueName}] concurrency=${concurrency}`);
    return worker;
  }

  async closeAll(): Promise<void> {
    const closePromises: Promise<void>[] = [];

    for (const [name, queue] of this.queues) {
      closePromises.push(
        queue.close().catch((err) => logger.error(`Error closing queue ${name}`, { error: err })),
      );
    }

    for (const [name, events] of this.queueEvents) {
      closePromises.push(
        events.close().catch((err) => logger.error(`Error closing queue events ${name}`, { error: err })),
      );
    }

    await Promise.all(closePromises);
    logger.info('All queues closed');
  }
}

export const queueManager = new QueueManager();

// ─── Job Type Definitions ─────────────────────────────────────────────────────
export interface NotificationJobData {
  userId: number;
  type: string;
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
  actionUrl?: string;
}

export interface EmailJobData {
  to: string;
  subject: string;
  template: string;
  variables: Record<string, unknown>;
  userId?: number;
}

export interface WebhookJobData {
  url: string;
  payload: Record<string, unknown>;
  secret?: string;
  retryCount?: number;
  eventType: string;
}

export interface RecommendationJobData {
  userId: number;
  types?: string[];
  force?: boolean;
}

export interface AnalyticsJobData {
  eventType: string;
  userId?: number;
  campusId?: number;
  entityType?: string;
  entityId?: number;
  properties: Record<string, unknown>;
}

export interface ReportJobData {
  reportType: string;
  userId: number;
  filters: Record<string, unknown>;
  format: 'csv' | 'json';
}

export interface SearchIndexJobData {
  entityType: 'service' | 'profile' | 'startup';
  entityId: number;
  action: 'index' | 'update' | 'delete';
}

export interface FraudCheckJobData {
  userId: number;
  eventType: string;
  metadata: Record<string, unknown>;
}

export interface SubscriptionRenewalJobData {
  subscriptionId: number;
  userId: number;
  plan: string;
}

export interface EscrowReleaseJobData {
  escrowId: number;
  orderId: number;
  releaseType: string;
}

export interface DataExportJobData {
  complianceRequestId: number;
  userId: number;
  requestType: string;
}

export interface RankingUpdateJobData {
  entityType: 'service' | 'freelancer' | 'startup' | 'campus';
  entityId?: number;
  campusId?: number;
  fullRecompute?: boolean;
}

export interface WarehouseIngestJobData {
  events: Array<{
    eventType: string;
    userId?: number;
    campusId?: number;
    properties: Record<string, unknown>;
  }>;
  batchId: string;
}
