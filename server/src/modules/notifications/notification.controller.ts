import type { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notification.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new NotificationService();

export async function listNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.list(req.user.id, Number(q.page) || 1, Number(q.limit) || 20, q.type);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getUnreadCount(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const count = await svc.getUnreadCount(req.user.id);
    ApiResponse.success(res, { unreadCount: count });
  } catch (e) { next(e); }
}

export async function markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.markRead(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function markAllRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.markAllRead(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteNotification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.delete(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function getSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getSettings(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function updateSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.updateSettings(req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
