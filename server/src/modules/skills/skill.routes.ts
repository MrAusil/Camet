import { Router } from 'express';
import * as ctrl from './skill.controller.js';
import { authMiddleware, requireAdmin, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  category: z.string().max(50).optional(),
});
const updateSchema = createSchema.partial();
const idParam = z.object({ id: z.coerce.number().int().positive() });

const router = Router();

router.get('/', ctrl.searchSkills);
router.get('/autocomplete', ctrl.autocomplete);
router.post('/', authMiddleware, requireAdmin(), validateBody(createSchema), ctrl.createSkill);
router.patch('/:id', authMiddleware, requireAdmin(), validateParams(idParam), validateBody(updateSchema), ctrl.updateSkill);
router.delete('/:id', authMiddleware, requireAdmin(), validateParams(idParam), ctrl.deleteSkill);

export { router as skillRoutes };
