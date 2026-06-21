import { Router } from 'express';
import * as ctrl from './activity-feed.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';

const router = Router();

router.get('/', authMiddleware, ctrl.getMyFeed);
router.get('/global', ctrl.getGlobalFeed);
router.post('/read', authMiddleware, ctrl.markRead);

export { router as activityFeedRoutes };
