import { Router } from 'express';
import * as ctrl from './moderation.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const reportSchema = z.object({
  targetType: z.enum(['message', 'conversation', 'user', 'service']),
  targetId: z.number().int().positive(),
  reason: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
});

const resolveSchema = z.object({
  status: z.enum(['resolved', 'dismissed']),
  resolution: z.string().min(1).max(5000),
  action: z.string().max(50).optional(),
});

const router = Router();
router.use(authMiddleware);

router.post('/', validateBody(reportSchema), ctrl.createReport);
router.get('/mine', ctrl.getMyReports);

// Admin routes
router.get('/', ctrl.listReports);
router.get('/:id', ctrl.getReport);
router.post('/:id/resolve', validateBody(resolveSchema), ctrl.resolveReport);

export { router as moderationRoutes };
