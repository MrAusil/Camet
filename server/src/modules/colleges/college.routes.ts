import { Router } from 'express';
import * as collegeController from './college.controller.js';
import {
  authMiddleware,
  requireAdmin,
  validateBody,
  validateQuery,
  validateParams,
} from '../../api/middlewares/index.js';
import {
  createCollegeSchema,
  updateCollegeSchema,
  listCollegesSchema,
  slugParamSchema,
} from '../../api/validators/index.js';

const router = Router();

// Public routes
router.get(
  '/',
  validateQuery(listCollegesSchema),
  collegeController.listColleges,
);

router.get(
  '/:slug',
  validateParams(slugParamSchema),
  collegeController.getBySlug,
);

// Admin routes
router.post(
  '/',
  authMiddleware,
  requireAdmin(),
  validateBody(createCollegeSchema),
  collegeController.createCollege,
);

router.patch(
  '/:slug',
  authMiddleware,
  requireAdmin(),
  validateParams(slugParamSchema),
  validateBody(updateCollegeSchema),
  collegeController.updateCollege,
);

export { router as collegeRoutes };
