import type { Request, Response, NextFunction } from 'express';
import { EscrowService } from './escrow.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new EscrowService();

/**
 * @swagger
 * /escrow/order/{orderId}:
 *   get:
 *     tags: [Escrow]
 *     summary: Get escrow for an order
 *     security: [{ bearerAuth: [] }]
 */
export async function getByOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getByOrder(Number(req.params.orderId));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/**
 * @swagger
 * /escrow/{id}/fund:
 *   post:
 *     tags: [Escrow]
 *     summary: Fund an escrow (buyer)
 *     security: [{ bearerAuth: [] }]
 */
export async function fund(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.fund(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/**
 * @swagger
 * /escrow/{id}/release:
 *   post:
 *     tags: [Escrow]
 *     summary: Release escrow funds
 *     security: [{ bearerAuth: [] }]
 */
export async function release(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { releaseType, amount } = req.body as { releaseType?: string; amount?: number };
    const data = await svc.release(Number(req.params.id), req.user.id, releaseType, amount);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/**
 * @swagger
 * /escrow/{id}/refund:
 *   post:
 *     tags: [Escrow]
 *     summary: Refund escrow to buyer
 *     security: [{ bearerAuth: [] }]
 */
export async function refundEscrow(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.refund(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/**
 * @swagger
 * /escrow/{id}/history:
 *   get:
 *     tags: [Escrow]
 *     summary: Get escrow event history
 *     security: [{ bearerAuth: [] }]
 */
export async function getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getHistory(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
