import type { Request, Response, NextFunction } from 'express';
import { PaymentService } from './payment.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new PaymentService();

/** @swagger
 * /payments/initiate:
 *   post:
 *     tags: [Payments]
 *     summary: Initiate a payment
 *     security: [{ bearerAuth: [] }]
 */
export async function initiate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { orderId, amount, currency, description } = req.body as {
      orderId: number; amount: number; currency?: string; description?: string;
    };
    const data = await svc.initiatePayment(orderId, amount, { currency, description });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /payments/verify:
 *   post:
 *     tags: [Payments]
 *     summary: Verify a payment
 *     security: [{ bearerAuth: [] }]
 */
export async function verify(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { providerRef, orderId } = req.body as { providerRef: string; orderId: number };
    const data = await svc.verifyPayment(providerRef, orderId);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /payments/refund:
 *   post:
 *     tags: [Payments]
 *     summary: Refund a payment
 *     security: [{ bearerAuth: [] }]
 */
export async function refund(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { orderId, amount, reason } = req.body as { orderId: number; amount: number; reason: string };
    const data = await svc.refundPayment(orderId, amount, reason);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /payments/order/{orderId}:
 *   get:
 *     tags: [Payments]
 *     summary: Get payments for an order
 *     security: [{ bearerAuth: [] }]
 */
export async function getByOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getPaymentsByOrder(Number(req.params.orderId));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
