import { Router } from 'express';
import * as ctrl from './mention.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';

const router = Router();
router.use(authMiddleware);

router.get('/', ctrl.listMyMentions);
router.post('/read', ctrl.markMentionsRead);

export { router as mentionRoutes };
