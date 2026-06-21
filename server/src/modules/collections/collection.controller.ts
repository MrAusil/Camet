import type { Request, Response, NextFunction } from 'express';
import { CollectionService } from './collection.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new CollectionService();

export async function createCollection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.create(req.user.id, req.body as { title: string; description?: string; visibility?: string });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listCollections(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const userId = q.mine === 'true' && req.user ? req.user.id : undefined;
    const { data, meta } = await svc.list(userId, Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getCollection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.findById(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function updateCollection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.update(Number(req.params.id), req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteCollection(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.remove(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.addItem(Number(req.params.id), req.user.id, req.body as { targetType: string; targetId: number; note?: string; sortOrder?: number });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function removeItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.removeItem(Number(req.params.id), Number(req.params.itemId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}
