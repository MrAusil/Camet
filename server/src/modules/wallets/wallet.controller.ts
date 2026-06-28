import type { Request, Response, NextFunction } from 'express';
import { WalletService } from './wallet.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new WalletService();

/**
 * @swagger
 * /wallets/balance:
 *   get:
 *     tags: [Wallets]
 *     summary: Get wallet balance
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Wallet balance details
 */
export async function getBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getBalance(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/**
 * @swagger
 * /wallets/transactions:
 *   get:
 *     tags: [Wallets]
 *     summary: Get wallet transaction history
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema: { type: string }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 50 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, default: 0 }
 *     responses:
 *       200:
 *         description: Transaction history
 */
export async function getTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getTransactions(req.user.id, {
      type: req.query.type as string | undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      offset: req.query.offset ? Number(req.query.offset) : undefined,
    });
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/**
 * @swagger
 * /wallets/deposit:
 *   post:
 *     tags: [Wallets]
 *     summary: Deposit funds into wallet
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount: { type: number }
 *               idempotencyKey: { type: string }
 *     responses:
 *       201:
 *         description: Deposit transaction created
 */
export async function deposit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { amount, idempotencyKey } = req.body as { amount: number; idempotencyKey?: string };
    const data = await svc.credit(req.user.id, amount, 'deposit', {
      description: 'Manual deposit',
      idempotencyKey,
    });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}
