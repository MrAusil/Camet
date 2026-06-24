import { Router } from 'express';
import * as ctrl from './presence.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const updateSchema = z.object({
  status: z.enum(['online', 'offline', 'idle', 'busy', 'dnd', 'invisible']),
  customMessage: z.string().max(200).optional(),
});

const router = Router();
router.use(authMiddleware);

router.get('/me', ctrl.getMyPresence);
router.patch('/me', validateBody(updateSchema), ctrl.updatePresence);
router.get('/bulk', ctrl.getBulkPresence);

export { router as presenceRoutes };
