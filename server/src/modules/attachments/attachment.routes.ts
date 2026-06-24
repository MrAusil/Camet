import { Router } from 'express';
import * as ctrl from './attachment.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  fileName: z.string().min(1).max(500),
  mimeType: z.string().min(1).max(100),
  size: z.number().int().positive(),
  url: z.string().url().max(2000),
  storageProvider: z.enum(['local', 's3']).optional(),
});

const router = Router();
router.use(authMiddleware);

router.post('/', validateBody(createSchema), ctrl.createAttachment);
router.get('/mine', ctrl.listMyUploads);
router.get('/conversations/:conversationId', ctrl.listByConversation);
router.get('/:id', ctrl.getAttachment);

export { router as attachmentRoutes };
