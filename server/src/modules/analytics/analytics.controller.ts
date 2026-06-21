import type { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new AnalyticsService();

export async function trackEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as {
      eventType: string; targetType?: string; targetId?: number; metadata?: Record<string, unknown>;
    };
    await svc.track({
      userId: req.user?.id,
      eventType: body.eventType,
      targetType: body.targetType,
      targetId: body.targetId,
      metadata: body.metadata,
      sessionId: req.headers['x-session-id'] as string | undefined,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    ApiResponse.success(res, { tracked: true });
  } catch (e) { next(e); }
}

export async function getServiceAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getServiceAnalytics(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getProfileAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getProfileAnalytics(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
