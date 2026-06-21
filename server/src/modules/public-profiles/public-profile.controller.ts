import type { Request, Response, NextFunction } from 'express';
import { PublicProfileService } from './public-profile.service.js';
import { ApiResponse } from '../../common/utils/index.js';

const svc = new PublicProfileService();
const pg = (req: Request) => ({ page: Number(req.query.page) || 1, limit: Number(req.query.limit) || 20 });

export async function getPublicProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.getFullProfile(req.params.username as string)); } catch (e) { next(e); }
}
export async function getPublicServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.getUserServices(req.params.username as string, page, limit)); } catch (e) { next(e); }
}
export async function getPublicReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.getUserReviews(req.params.username as string, page, limit)); } catch (e) { next(e); }
}
export async function getPublicStartups(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { const { page, limit } = pg(req); ApiResponse.success(res, await svc.getUserStartups(req.params.username as string, page, limit)); } catch (e) { next(e); }
}
