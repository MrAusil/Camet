import { Router } from 'express';
import * as ctrl from './category.controller.js';
import { authMiddleware, requireAdmin, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(500).optional(),
  icon: z.string().max(100).optional(),
  parentId: z.number().int().positive().optional(),
  sortOrder: z.number().int().min(0).default(0),
});

const updateSchema = createSchema.partial();
const idParamSchema = z.object({ id: z.coerce.number().int().positive() });
const slugParamSchema = z.object({ slug: z.string().min(1).max(200) });

const router = Router();

router.get('/', ctrl.listCategories);
router.get('/counts', ctrl.listCategoriesWithCounts);
router.get('/:slug', validateParams(slugParamSchema), ctrl.getCategoryBySlug);
router.post('/', authMiddleware, requireAdmin(), validateBody(createSchema), ctrl.createCategory);
router.patch('/:id', authMiddleware, requireAdmin(), validateParams(idParamSchema), validateBody(updateSchema), ctrl.updateCategory);
router.delete('/:id', authMiddleware, requireAdmin(), validateParams(idParamSchema), ctrl.deleteCategory);

export { router as categoryRoutes };
