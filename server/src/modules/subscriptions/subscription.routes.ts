import { Router } from 'express';
import * as ctrl from './subscription.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const subscribeSchema = z.object({
  plan: z.enum(['free', 'pro', 'elite', 'enterprise']),
  billingCycle: z.enum(['monthly', 'quarterly', 'yearly']).default('monthly'),
});

const router = Router();

router.get('/plans', ctrl.getPlans);

router.use(authMiddleware);
router.post('/subscribe', validateBody(subscribeSchema), ctrl.subscribe);
router.post('/cancel', ctrl.cancelSubscription);
router.get('/current', ctrl.getCurrent);
router.get('/entitlements', ctrl.getEntitlements);
router.get('/entitlements/:feature', ctrl.checkEntitlement);

export { router as subscriptionRoutes };
