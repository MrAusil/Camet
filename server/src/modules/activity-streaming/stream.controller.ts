import type { Request, Response, NextFunction } from 'express';
import { ActivityStreamService } from './stream.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new ActivityStreamService();

export async function getUserStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const userId = req.params.userId ? Number(req.params.userId) : req.user.id;
    const { data, meta } = await svc.getUserStream(userId, Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getCampusStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.getCampusStream(Number(req.params.campusId), Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getGlobalStream(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.getGlobalStream(Number(q.page) || 1, Number(q.limit) || 20, q.eventType);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getStats(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
