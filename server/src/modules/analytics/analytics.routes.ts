import { Router } from 'express';
import * as ctrl from './analytics.controller.js';
import { authMiddleware, optionalAuthMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const trackSchema = z.object({
  eventType: z.enum(['service_view', 'profile_view', 'search', 'click', 'order_placed', 'application_sent', 'bookmark_added']),
  targetType: z.string().max(50).optional(),
  targetId: z.number().int().positive().optional(),
  metadata: z.record(z.unknown()).optional(),
});

const router = Router();

router.post('/track', optionalAuthMiddleware, validateBody(trackSchema), ctrl.trackEvent);
router.get('/service/:id', authMiddleware, ctrl.getServiceAnalytics);
router.get('/profile', authMiddleware, ctrl.getProfileAnalytics);

export { router as analyticsRoutes };
