import { Router } from 'express';
import * as ctrl from './dispute.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const idParam = z.object({ id: z.coerce.number().int().positive() });
const openSchema = z.object({
  orderId: z.number().int().positive(),
  reason: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
});
const messageSchema = z.object({
  content: z.string().min(1).max(5000),
  isAdminNote: z.boolean().optional(),
});
const evidenceSchema = z.object({
  evidence: z.array(z.unknown()),
});
const resolveSchema = z.object({
  resolution: z.enum(['refund_buyer', 'release_seller', 'partial_refund', 'dispute_cancelled']),
  resolutionNote: z.string().max(5000).optional(),
  refundAmount: z.number().positive().optional(),
});

const router = Router();
router.use(authMiddleware);

router.post('/', validateBody(openSchema), ctrl.openDispute);
router.get('/', ctrl.listDisputes);
router.get('/:id', validateParams(idParam), ctrl.getDispute);
router.post('/:id/message', validateParams(idParam), validateBody(messageSchema), ctrl.addMessage);
router.post('/:id/evidence', validateParams(idParam), validateBody(evidenceSchema), ctrl.submitEvidence);
router.post('/:id/resolve', validateParams(idParam), validateBody(resolveSchema), ctrl.resolveDispute);
router.post('/:id/escalate', validateParams(idParam), ctrl.escalateDispute);

export { router as disputeRoutes };
