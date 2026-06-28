import type { Request, Response, NextFunction } from 'express';
import { RewardService } from './reward.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const svc = new RewardService();

export async function getMyRewards(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getByUser(req.user.id, req.query.type as string | undefined);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getTotalRewards(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const total = await svc.getTotalRewards(req.user.id);
    ApiResponse.success(res, { total });
  } catch (e) { next(e); }
}
