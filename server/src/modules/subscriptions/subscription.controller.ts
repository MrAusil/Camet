import type { Request, Response, NextFunction } from 'express';
import { SubscriptionService } from './subscription.service.js';
import { EntitlementService } from './entitlement.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new SubscriptionService();
const entitlementSvc = new EntitlementService();

/** @swagger
 * /subscriptions/plans:
 *   get:
 *     tags: [Subscriptions]
 *     summary: Get available plans
 */
export async function getPlans(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try { ApiResponse.success(res, await svc.getPlans()); } catch (e) { next(e); }
}

export async function subscribe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { plan, billingCycle } = req.body as { plan: string; billingCycle: string };
    const data = await svc.subscribe(req.user.id, plan, billingCycle);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function cancelSubscription(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.cancel(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getCurrent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getCurrent(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getEntitlements(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const features = await entitlementSvc.getFeatures(req.user.id);
    ApiResponse.success(res, { features });
  } catch (e) { next(e); }
}

export async function checkEntitlement(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const feature = req.params.feature as string;
    const data = await entitlementSvc.checkEntitlement(req.user.id, feature);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
