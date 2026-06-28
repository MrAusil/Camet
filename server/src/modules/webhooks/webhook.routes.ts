import { Router } from 'express';
import * as ctrl from './webhook.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';
import { requireAdmin } from '../../api/middlewares/index.js';

const router = Router();

// No auth — signature verified internally
router.post('/:provider', ctrl.handleWebhook);

// Admin: view webhook events
router.get('/events', authMiddleware, requireAdmin(), ctrl.listEvents);

export { router as webhookRoutes };
