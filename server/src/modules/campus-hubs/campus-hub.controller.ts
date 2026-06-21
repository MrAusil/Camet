import type { Request, Response, NextFunction } from 'express';
import { CampusHubService } from './campus-hub.service.js';
import { ApiResponse } from '../../common/utils/index.js';

const svc = new CampusHubService();

export async function listHubs(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.list()); } catch (e) { next(e); }
}

export async function getHub(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.findBySlug(req.params.slug as string)); } catch (e) { next(e); }
}

export async function getLeaderboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.getLeaderboard(req.params.slug as string, Number(req.query.limit) || 10)); } catch (e) { next(e); }
}

export async function getHubServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.getServices(req.params.slug as string, Number(req.query.page) || 1, Number(req.query.limit) || 20)); } catch (e) { next(e); }
}

export async function getHubStartups(req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.getStartups(req.params.slug as string, Number(req.query.page) || 1, Number(req.query.limit) || 20)); } catch (e) { next(e); }
}
