import { Router } from 'express';
import * as ctrl from './commission.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { requireAdmin } from '../../api/middlewares/index.js';
import { z } from 'zod';

const previewSchema = z.object({
  amount: z.number().positive(),
  categoryId: z.number().int().positive().optional(),
  subscriptionPlan: z.string().optional(),
  sellerVolume: z.number().optional(),
});

const router = Router();
router.use(authMiddleware);

router.get('/', requireAdmin(), ctrl.listCommissions);
router.get('/revenue', requireAdmin(), ctrl.getRevenue);
router.post('/preview', validateBody(previewSchema), ctrl.calculatePreview);

export { router as commissionRoutes };
