import type { Request, Response, NextFunction } from 'express';
import { CommissionService } from './commission.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new CommissionService();

/** @swagger
 * /commissions:
 *   get:
 *     tags: [Commissions]
 *     summary: List all commission records (admin)
 *     security: [{ bearerAuth: [] }]
 */
export async function listCommissions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getAll({
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      offset: req.query.offset ? Number(req.query.offset) : undefined,
    });
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getRevenue(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getTotalRevenue();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function calculatePreview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { amount, categoryId, subscriptionPlan, sellerVolume } = req.body as {
      amount: number; categoryId?: number; subscriptionPlan?: string; sellerVolume?: number;
    };
    const { rate, tier } = svc.calculateRate({ amount, categoryId, subscriptionPlan, sellerVolume });
    const commissionAmount = svc.calculateAmount(amount, rate);
    ApiResponse.success(res, { rate, tier, commissionAmount, sellerAmount: amount - commissionAmount });
  } catch (e) { next(e); }
}
