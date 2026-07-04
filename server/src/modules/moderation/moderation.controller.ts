import type { Request, Response, NextFunction } from 'express';
import { ModerationService } from './moderation.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError, ForbiddenError } from '../../common/errors/index.js';

const svc = new ModerationService();

function requireAdmin(req: Request): void {
  if (!req.user) throw new UnauthorizedError();
  if (!['admin', 'moderator', 'super_admin'].includes(req.user.role)) {
    throw new ForbiddenError('Admin access required');
  }
}

export async function createReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.createReport(req.user.id, req.body as {
      targetType: string; targetId: number; reason: string; description?: string;
    });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listReports(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    requireAdmin(req);
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.listReports(Number(q.page) || 1, Number(q.limit) || 20, q.status);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    requireAdmin(req);
    const data = await svc.getReport(Number(req.params['id'] ?? '0'));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function resolveReport(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    requireAdmin(req);
    const data = await svc.resolveReport(Number(req.params['id'] ?? '0'), req.user!.id, req.body as {
      status: 'resolved' | 'dismissed'; resolution: string; action?: string;
    });
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getMyReports(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.getMyReports(req.user.id, Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}
