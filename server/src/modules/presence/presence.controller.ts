import type { Request, Response, NextFunction } from 'express';
import { PresenceService } from './presence.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new PresenceService();

export async function getMyPresence(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getStatus(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function updatePresence(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const body = req.body as { status: string; customMessage?: string };
    const data = await svc.setStatus(req.user.id, body.status, body.customMessage);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getBulkPresence(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const userIds = ((req.query.userIds as string) ?? '').split(',').map(Number).filter(Boolean);
    const data = await svc.getBulk(userIds);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
