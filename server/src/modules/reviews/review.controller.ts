import type { Request, Response, NextFunction } from 'express';
import { ReviewService } from './review.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new ReviewService();

export async function createReview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.create(req.user.id, req.body as Parameters<ReviewService['create']>[1]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getReviewsByUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const page = Number(q.page) || 1;
    const limit = Number(q.limit) || 20;
    const userId = Number(req.params.userId);
    const { data, total } = await svc.findByUser(userId, page, limit);
    const meta = PaginationHelper.buildMeta({ page, limit }, total);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getReviewsByService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const page = Number(q.page) || 1;
    const limit = Number(q.limit) || 20;
    const { data, total } = await svc.findByService(Number(req.params.serviceId), page, limit);
    const meta = PaginationHelper.buildMeta({ page, limit }, total);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getReviewById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.findById(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
