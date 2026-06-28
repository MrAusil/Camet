import type { Request, Response, NextFunction } from 'express';
import { AdminFinanceService } from './admin-finance.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const svc = new AdminFinanceService();

export async function walletAdjustment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { userId, amount, reason } = req.body as { userId: number; amount: number; reason: string };
    const data = await svc.manualWalletAdjustment(req.user.id, userId, amount, reason);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function escrowRelease(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.manualEscrowRelease(req.user.id, Number(req.params.escrowId));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function escrowRefund(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.manualEscrowRefund(req.user.id, Number(req.params.escrowId));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function grantReward(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { userId, amount, source } = req.body as { userId: number; amount: number; source: string };
    const data = await svc.grantReward(req.user.id, userId, amount, source);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updateSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { userId, plan, status } = req.body as { userId: number; plan: string; status: string };
    const data = await svc.updateSubscription(req.user.id, userId, plan, status);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getAuditLog(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getAuditLog({
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      offset: req.query.offset ? Number(req.query.offset) : undefined,
      actorId: req.query.actorId ? Number(req.query.actorId) : undefined,
      action: req.query.action as string | undefined,
    });
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
