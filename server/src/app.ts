import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import { env, corsConfig, authConfig } from './common/config/index.js';
import { requestLogger } from './common/logging/index.js';
import { globalErrorHandler } from './common/errors/index.js';
import {
  globalRateLimiter,
  requestIdMiddleware,
  notFoundHandler,
} from './api/middlewares/index.js';
import { apiRoutes } from './routes.js';
import { swaggerConfig } from './common/docs/swagger.config.js';
import { metricsMiddleware, metricsHandler, healthHandler, readinessHandler, initMetrics } from './modules/monitoring/index.js';
import { initScheduler } from './scheduler.js';

export function createApp(): express.Express {
  const app = express();

  // ─── Security ────────────────────────────────────────
  app.use(helmet({
    contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false,
  }));
  app.use(cors(corsConfig));
  app.use(hpp()); // HTTP Parameter Pollution protection

  // ─── Parsing ─────────────────────────────────────────
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser(authConfig.cookie.secret));
  app.use(compression());

  // ─── Request Tracing & Logging ───────────────────────
  app.use(requestIdMiddleware);
  app.use(requestLogger);

  // ─── Phase 5: Prometheus Metrics Middleware ──────────
  app.use(metricsMiddleware);

  // ─── Rate Limiting ───────────────────────────────────
  app.use(globalRateLimiter);

  // ─── Static Files (uploads) ──────────────────────────
  app.use('/uploads', express.static(env.STORAGE_LOCAL_PATH));

  // ─── Phase 5: Observability Endpoints ───────────────
  app.get('/health', healthHandler);
  app.get('/health/ready', readinessHandler);
  app.get('/metrics', metricsHandler);

  // ─── API Routes ──────────────────────────────────────
  app.use(env.API_PREFIX, apiRoutes);

  // ─── Swagger Documentation ───────────────────────────
  const swaggerSpec = swaggerJsdoc(swaggerConfig);
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'CAMET API Docs v5',
  }));
  app.get('/api/docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  // ─── 404 & Error Handling ────────────────────────────
  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  // ─── Phase 5: Initialize Metrics & Scheduler ────────
  initMetrics();
  initScheduler();

  return app;
}
