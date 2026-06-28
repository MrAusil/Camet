import type { Request, Response, NextFunction } from 'express';
import { BoostService } from './boost.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const svc = new BoostService();

/** @swagger
 * /boosts:
 *   post:
 *     tags: [Boosts]
 *     summary: Create a boost
 *     security: [{ bearerAuth: [] }]
 */
export async function createBoost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.create(req.user.id, req.body as { targetId: number; targetType: string; duration: number; budget: number });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getMyBoosts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getByUser(req.user.id, req.query.status as string | undefined);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getAnalytics(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function pauseBoost(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.pause(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getActiveBoosts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.getActiveBoosts(req.query.targetType as string | undefined);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
