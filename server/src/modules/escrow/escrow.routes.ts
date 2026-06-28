import { Router } from 'express';
import * as ctrl from './escrow.controller.js';
import { authMiddleware, validateParams, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const idParam = z.object({ id: z.coerce.number().int().positive() });
const orderIdParam = z.object({ orderId: z.coerce.number().int().positive() });
const releaseSchema = z.object({
  releaseType: z.enum(['full', 'partial', 'milestone']).default('full'),
  amount: z.number().positive().optional(),
});

const router = Router();
router.use(authMiddleware);

router.get('/order/:orderId', validateParams(orderIdParam), ctrl.getByOrder);
router.post('/:id/fund', validateParams(idParam), ctrl.fund);
router.post('/:id/release', validateParams(idParam), validateBody(releaseSchema), ctrl.release);
router.post('/:id/refund', validateParams(idParam), ctrl.refundEscrow);
router.get('/:id/history', validateParams(idParam), ctrl.getHistory);

export { router as escrowRoutes };
