import { Router } from 'express';
import * as ctrl from './message-search.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';

const router = Router();
router.use(authMiddleware);

router.get('/messages', ctrl.searchMessages);
router.get('/conversations', ctrl.searchConversations);
router.get('/attachments', ctrl.searchAttachments);

export { router as messageSearchRoutes };
