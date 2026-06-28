import { Router } from 'express';
import * as ctrl from './wallet.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const depositSchema = z.object({
  amount: z.number().positive().max(1000000),
  idempotencyKey: z.string().max(100).optional(),
});

const router = Router();
router.use(authMiddleware);

router.get('/balance', ctrl.getBalance);
router.get('/transactions', ctrl.getTransactions);
router.post('/deposit', validateBody(depositSchema), ctrl.deposit);

export { router as walletRoutes };
