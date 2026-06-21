import { Router } from 'express';
import * as ctrl from './order.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  serviceId: z.number().int().positive(),
  packageId: z.number().int().positive(),
  requirements: z.record(z.unknown()).optional(),
  buyerNote: z.string().max(2000).optional(),
});
const idParam = z.object({ id: z.coerce.number().int().positive() });
const uuidParam = z.object({ uuid: z.string().uuid() });
const noteSchema = z.object({ note: z.string().max(2000).optional() });

const deliverableSchema = z.object({
  type: z.enum(['text', 'file', 'link']),
  content: z.string().min(1).max(50000),
  fileName: z.string().max(255).optional(),
  fileUrl: z.string().url().max(500).optional(),
  fileSize: z.number().int().positive().optional(),
  message: z.string().max(2000).optional(),
});

const router = Router();
router.use(authMiddleware);

router.post('/', validateBody(createSchema), ctrl.createOrder);
router.get('/', ctrl.listOrders);
router.get('/:uuid', validateParams(uuidParam), ctrl.getOrder);

router.post('/:id/pay', validateParams(idParam), ctrl.payOrder);
router.post('/:id/deliver', validateParams(idParam), validateBody(noteSchema), ctrl.deliverOrder);
router.post('/:id/revision', validateParams(idParam), validateBody(noteSchema), ctrl.requestRevision);
router.post('/:id/complete', validateParams(idParam), ctrl.completeOrder);
router.post('/:id/cancel', validateParams(idParam), validateBody(noteSchema), ctrl.cancelOrder);
router.post('/:id/dispute', validateParams(idParam), validateBody(noteSchema), ctrl.disputeOrder);

router.get('/:id/timeline', validateParams(idParam), ctrl.getTimeline);
router.post('/:id/deliverables', validateParams(idParam), validateBody(deliverableSchema), ctrl.addDeliverable);
router.get('/:id/deliverables', validateParams(idParam), ctrl.getDeliverables);

export { router as orderRoutes };
