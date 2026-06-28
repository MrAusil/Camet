import { Router } from 'express';
import * as ctrl from './reward.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';
const router = Router();
router.use(authMiddleware);
router.get('/', ctrl.getMyRewards);
router.get('/total', ctrl.getTotalRewards);
export { router as rewardRoutes };
