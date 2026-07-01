import type { Request, Response, NextFunction } from 'express';
import {
  httpRequestDuration,
  httpRequestTotal,
  httpRequestErrors,
  metricsRegistry,
} from './metrics.service.js';
import { env } from '../../common/config/index.js';

// ─── Prometheus Metrics Middleware ────────────────────────────────────────────
export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (!env.METRICS_ENABLED) {
    next();
    return;
  }

  const start = Date.now();

  res.on('finish', () => {
    const durationSeconds = (Date.now() - start) / 1000;
    const route = req.route?.path ?? req.path ?? 'unknown';
    const method = req.method;
    const statusCode = String(res.statusCode);

    httpRequestDuration.observe({ method, route, status_code: statusCode }, durationSeconds);
    httpRequestTotal.inc({ method, route, status_code: statusCode });

    if (res.statusCode >= 400) {
      httpRequestErrors.inc({
        method,
        route,
        error_type: res.statusCode >= 500 ? 'server_error' : 'client_error',
      });
    }
  });

  next();
}

// ─── Metrics Endpoint Handler ─────────────────────────────────────────────────
export async function metricsHandler(_req: Request, res: Response): Promise<void> {
  try {
    res.set('Content-Type', metricsRegistry.contentType);
    const metrics = await metricsRegistry.metrics();
    res.end(metrics);
  } catch {
    res.status(500).end();
  }
}

// ─── Health Check Handler ─────────────────────────────────────────────────────
export async function healthHandler(req: Request, res: Response): Promise<void> {
  // Simple liveness probe — just return 200
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '5.0.0',
    env: env.NODE_ENV,
  });
}

// ─── Readiness Check Handler ──────────────────────────────────────────────────
export async function readinessHandler(_req: Request, res: Response): Promise<void> {
  // In production this would check DB and Redis connectivity
  res.json({
    status: 'ready',
    timestamp: new Date().toISOString(),
  });
}
