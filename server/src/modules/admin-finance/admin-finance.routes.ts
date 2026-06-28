import { Router } from 'express';
import * as ctrl from './admin-finance.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { requireAdmin } from '../../api/middlewares/index.js';
import { z } from 'zod';

const adjustmentSchema = z.object({
  userId: z.number().int().positive(),
  amount: z.number().refine(v => v !== 0, 'Amount cannot be zero'),
  reason: z.string().min(1).max(1000),
});
const rewardSchema = z.object({
  userId: z.number().int().positive(),
  amount: z.number().positive(),
  source: z.string().min(1).max(200),
});
const subSchema = z.object({
  userId: z.number().int().positive(),
  plan: z.enum(['free', 'pro', 'elite', 'enterprise']),
  status: z.enum(['sub_active', 'sub_paused', 'sub_cancelled', 'sub_expired']),
});
const escrowIdParam = z.object({ escrowId: z.coerce.number().int().positive() });

const router = Router();
router.use(authMiddleware, requireAdmin());

router.post('/wallet-adjustment', validateBody(adjustmentSchema), ctrl.walletAdjustment);
router.post('/escrow/:escrowId/release', validateParams(escrowIdParam), ctrl.escrowRelease);
router.post('/escrow/:escrowId/refund', validateParams(escrowIdParam), ctrl.escrowRefund);
router.post('/grant-reward', validateBody(rewardSchema), ctrl.grantReward);
router.post('/update-subscription', validateBody(subSchema), ctrl.updateSubscription);
router.get('/audit-log', ctrl.getAuditLog);

export { router as adminFinanceRoutes };
