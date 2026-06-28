import { Router } from 'express';
import * as ctrl from './payment.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const initiateSchema = z.object({
  orderId: z.number().int().positive(),
  amount: z.number().positive(),
  currency: z.string().length(3).optional(),
  description: z.string().max(500).optional(),
});
const verifySchema = z.object({
  providerRef: z.string().min(1),
  orderId: z.number().int().positive(),
});
const refundSchema = z.object({
  orderId: z.number().int().positive(),
  amount: z.number().positive(),
  reason: z.string().min(1).max(500),
});
const orderIdParam = z.object({ orderId: z.coerce.number().int().positive() });

const router = Router();
router.use(authMiddleware);

router.post('/initiate', validateBody(initiateSchema), ctrl.initiate);
router.post('/verify', validateBody(verifySchema), ctrl.verify);
router.post('/refund', validateBody(refundSchema), ctrl.refund);
router.get('/order/:orderId', validateParams(orderIdParam), ctrl.getByOrder);

export { router as paymentRoutes };
