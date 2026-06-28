import { Router } from 'express';
import * as ctrl from './boost.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  targetId: z.number().int().positive(),
  targetType: z.enum(['gig', 'boost_profile', 'boost_startup', 'campus', 'homepage']),
  duration: z.number().int().positive(),
  budget: z.number().positive(),
});
const idParam = z.object({ id: z.coerce.number().int().positive() });

const router = Router();
router.get('/active', ctrl.getActiveBoosts);
router.use(authMiddleware);
router.post('/', validateBody(createSchema), ctrl.createBoost);
router.get('/', ctrl.getMyBoosts);
router.get('/:id/analytics', validateParams(idParam), ctrl.getAnalytics);
router.post('/:id/pause', validateParams(idParam), ctrl.pauseBoost);

export { router as boostRoutes };
