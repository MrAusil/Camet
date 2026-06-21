import { Router } from 'express';
import * as ctrl from './bookmark.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const toggleSchema = z.object({
  targetType: z.enum(['service', 'profile', 'project', 'startup']),
  targetId: z.number().int().positive(),
});

const router = Router();
router.use(authMiddleware);

router.post('/', validateBody(toggleSchema), ctrl.toggleBookmark);
router.get('/', ctrl.listBookmarks);
router.get('/check', ctrl.checkBookmark);
router.delete('/:id', ctrl.removeBookmark);

export { router as bookmarkRoutes };
