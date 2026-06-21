import type { Request, Response, NextFunction } from 'express';
import { BookmarkService } from './bookmark.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new BookmarkService();

export async function toggleBookmark(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { targetType, targetId } = req.body as { targetType: string; targetId: number };
    const data = await svc.toggle(req.user.id, targetType, targetId);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function listBookmarks(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.list(req.user.id, q.targetType, Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function checkBookmark(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string>;
    const bookmarked = await svc.check(req.user.id, q.targetType!, Number(q.targetId));
    ApiResponse.success(res, { bookmarked });
  } catch (e) { next(e); }
}

export async function removeBookmark(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.remove(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}
