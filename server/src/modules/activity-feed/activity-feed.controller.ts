import type { Request, Response, NextFunction } from 'express';
import { ActivityFeedService } from './activity-feed.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new ActivityFeedService();

export async function getMyFeed(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { data, meta } = await svc.getMyFeed(req.user.id, Number(req.query.page) || 1, Number(req.query.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getGlobalFeed(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { data, meta } = await svc.getGlobalFeed(Number(req.query.page) || 1, Number(req.query.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.markRead(req.user.id, req.body ? (req.body as { itemId?: number }).itemId : undefined);
    ApiResponse.success(res, { read: true });
  } catch (e) { next(e); }
}
