import { Router } from 'express';
import * as ctrl from './stream.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';

const router = Router();
router.use(authMiddleware);

router.get('/me', ctrl.getUserStream);
router.get('/user/:userId', ctrl.getUserStream);
router.get('/campus/:campusId', ctrl.getCampusStream);
router.get('/global', ctrl.getGlobalStream);
router.get('/stats', ctrl.getStats);

export { router as activityStreamRoutes };
