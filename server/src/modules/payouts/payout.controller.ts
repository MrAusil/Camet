import type { Request, Response, NextFunction } from 'express';
import { PayoutService } from './payout.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new PayoutService();

/** @swagger
 * /payouts:
 *   post:
 *     tags: [Payouts]
 *     summary: Request a payout
 *     security: [{ bearerAuth: [] }]
 */
export async function requestPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.request(req.user.id, req.body as { method: string; amount: number; bankDetails?: Record<string, unknown> });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getMyPayouts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getByUser(req.user.id, req.query.status as string | undefined);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function listPending(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.listPending();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function approvePayout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.approve(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function rejectPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { reason } = req.body as { reason: string };
    const data = await svc.reject(Number(req.params.id), req.user.id, reason);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function processPayout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.process(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function completePayout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { providerRef } = req.body as { providerRef?: string };
    const data = await svc.complete(Number(req.params.id), providerRef);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
