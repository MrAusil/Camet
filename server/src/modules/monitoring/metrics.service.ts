import {
  Registry,
  Counter,
  Histogram,
  Gauge,
  collectDefaultMetrics,
} from 'prom-client';
import { env } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';

// ─── Registry ─────────────────────────────────────────────────────────────────
export const metricsRegistry = new Registry();

metricsRegistry.setDefaultLabels({ app: 'camet', env: env.NODE_ENV });

if (env.METRICS_ENABLED) {
  collectDefaultMetrics({
    register: metricsRegistry,
    prefix: 'camet_',
  });
}

// ─── HTTP Metrics ─────────────────────────────────────────────────────────────
export const httpRequestDuration = new Histogram({
  name: 'camet_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [metricsRegistry],
});

export const httpRequestTotal = new Counter({
  name: 'camet_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [metricsRegistry],
});

export const httpRequestErrors = new Counter({
  name: 'camet_http_request_errors_total',
  help: 'Total number of HTTP request errors',
  labelNames: ['method', 'route', 'error_type'],
  registers: [metricsRegistry],
});

// ─── Business Metrics ─────────────────────────────────────────────────────────
export const activeUsers = new Gauge({
  name: 'camet_active_users',
  help: 'Number of active users (online via socket)',
  registers: [metricsRegistry],
});

export const ordersCreated = new Counter({
  name: 'camet_orders_created_total',
  help: 'Total orders created',
  labelNames: ['status'],
  registers: [metricsRegistry],
});

export const revenueTotal = new Gauge({
  name: 'camet_platform_revenue_usd',
  help: 'Total platform revenue collected',
  registers: [metricsRegistry],
});

export const walletTransactions = new Counter({
  name: 'camet_wallet_transactions_total',
  help: 'Total wallet transactions',
  labelNames: ['type'],
  registers: [metricsRegistry],
});

export const moderationCasesGauge = new Gauge({
  name: 'camet_moderation_open_cases',
  help: 'Number of open moderation cases',
  labelNames: ['priority'],
  registers: [metricsRegistry],
});

// ─── Queue Metrics ────────────────────────────────────────────────────────────
export const queueJobsTotal = new Counter({
  name: 'camet_queue_jobs_total',
  help: 'Total queue jobs processed',
  labelNames: ['queue', 'status'],
  registers: [metricsRegistry],
});

export const queueJobDuration = new Histogram({
  name: 'camet_queue_job_duration_seconds',
  help: 'Duration of queue job processing',
  labelNames: ['queue', 'job_name'],
  buckets: [0.1, 0.5, 1, 5, 10, 30, 60],
  registers: [metricsRegistry],
});

export const queueDepth = new Gauge({
  name: 'camet_queue_depth',
  help: 'Current queue depth (waiting jobs)',
  labelNames: ['queue'],
  registers: [metricsRegistry],
});

// ─── Database Metrics ─────────────────────────────────────────────────────────
export const dbQueryDuration = new Histogram({
  name: 'camet_db_query_duration_seconds',
  help: 'Database query duration',
  labelNames: ['operation', 'model'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
  registers: [metricsRegistry],
});

export const dbConnectionPool = new Gauge({
  name: 'camet_db_connection_pool_size',
  help: 'Database connection pool size',
  registers: [metricsRegistry],
});

// ─── Cache Metrics ────────────────────────────────────────────────────────────
export const cacheHits = new Counter({
  name: 'camet_cache_hits_total',
  help: 'Total cache hits',
  labelNames: ['cache'],
  registers: [metricsRegistry],
});

export const cacheMisses = new Counter({
  name: 'camet_cache_misses_total',
  help: 'Total cache misses',
  labelNames: ['cache'],
  registers: [metricsRegistry],
});

// ─── Security Metrics ─────────────────────────────────────────────────────────
export const authFailures = new Counter({
  name: 'camet_auth_failures_total',
  help: 'Total authentication failures',
  labelNames: ['reason'],
  registers: [metricsRegistry],
});

export const rateLimitHits = new Counter({
  name: 'camet_rate_limit_hits_total',
  help: 'Total rate limit hits',
  labelNames: ['route'],
  registers: [metricsRegistry],
});

// ─── Startup ─────────────────────────────────────────────────────────────────

export function initMetrics(): void {
  if (!env.METRICS_ENABLED) {
    logger.info('Metrics collection disabled');
    return;
  }
  logger.info('Prometheus metrics initialized', {
    interval: env.METRICS_COLLECT_INTERVAL_MS,
  });
}
