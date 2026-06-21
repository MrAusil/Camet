import type { Request, Response, NextFunction } from 'express';
import { DiscoverService } from './discover.service.js';
import { ApiResponse } from '../../common/utils/index.js';

const svc = new DiscoverService();

const pg = (req: Request) => ({ page: Number(req.query.page) || 1, limit: Number(req.query.limit) || 20 });

export async function trending(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.trending(page, limit)); } catch (e) { next(e); }
}
export async function featured(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.featured(page, limit)); } catch (e) { next(e); }
}
export async function topRated(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.topRated(page, limit)); } catch (e) { next(e); }
}
export async function mostOrdered(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.mostOrdered(page, limit)); } catch (e) { next(e); }
}
export async function newest(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.newest(page, limit)); } catch (e) { next(e); }
}
export async function campusTrending(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.campusTrending(req.params.slug as string, page, limit)); } catch (e) { next(e); }
}
export async function recommended(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) { ApiResponse.success(res, await svc.trending()); return; }
    ApiResponse.success(res, await svc.recommended(req.user.id, Number(req.query.limit) || 20));
  } catch (e) { next(e); }
}
