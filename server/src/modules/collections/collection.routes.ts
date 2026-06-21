import { Router } from 'express';
import * as ctrl from './collection.controller.js';
import { authMiddleware, optionalAuthMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  description: z.string().max(2000).optional(),
  visibility: z.enum(['public', 'private', 'campus_only']).default('public'),
});
const itemSchema = z.object({
  targetType: z.enum(['service', 'profile', 'project', 'startup']),
  targetId: z.number().int().positive(),
  note: z.string().max(500).optional(),
  sortOrder: z.number().int().min(0).default(0),
});

const router = Router();

router.post('/', authMiddleware, validateBody(createSchema), ctrl.createCollection);
router.get('/', optionalAuthMiddleware, ctrl.listCollections);
router.get('/:id', ctrl.getCollection);
router.patch('/:id', authMiddleware, ctrl.updateCollection);
router.delete('/:id', authMiddleware, ctrl.deleteCollection);
router.post('/:id/items', authMiddleware, validateBody(itemSchema), ctrl.addItem);
router.delete('/:id/items/:itemId', authMiddleware, ctrl.removeItem);

export { router as collectionRoutes };
