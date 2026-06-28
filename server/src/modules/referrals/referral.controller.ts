import type { Request, Response, NextFunction } from 'express';
import { ReferralService } from './referral.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const svc = new ReferralService();

export async function generateCode(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.generateCode(req.user.id);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function trackClick(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await svc.trackClick(req.params.code as string);
    ApiResponse.success(res, { tracked: true });
  } catch (e) { next(e); }
}

export async function registerReferral(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { code } = req.body as { code: string };
    const data = await svc.registerReferral(code, req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getMyReferrals(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getMyReferrals(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
