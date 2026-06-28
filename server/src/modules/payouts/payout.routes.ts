import { Router } from 'express';
import * as ctrl from './payout.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { requireAdmin } from '../../api/middlewares/index.js';
import { z } from 'zod';

const requestSchema = z.object({
  method: z.enum(['bank_account', 'upi', 'stripe_connect', 'paypal']),
  amount: z.number().positive(),
  bankDetails: z.record(z.unknown()).optional(),
});
const idParam = z.object({ id: z.coerce.number().int().positive() });
const rejectSchema = z.object({ reason: z.string().min(1).max(1000) });
const completeSchema = z.object({ providerRef: z.string().optional() });

const router = Router();
router.use(authMiddleware);

router.post('/', validateBody(requestSchema), ctrl.requestPayout);
router.get('/', ctrl.getMyPayouts);

// Admin routes
router.get('/pending', requireAdmin(), ctrl.listPending);
router.post('/:id/approve', validateParams(idParam), requireAdmin(), ctrl.approvePayout);
router.post('/:id/reject', validateParams(idParam), requireAdmin(), validateBody(rejectSchema), ctrl.rejectPayout);
router.post('/:id/process', validateParams(idParam), requireAdmin(), ctrl.processPayout);
router.post('/:id/complete', validateParams(idParam), requireAdmin(), validateBody(completeSchema), ctrl.completePayout);

export { router as payoutRoutes };
