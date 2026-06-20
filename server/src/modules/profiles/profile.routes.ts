import { Router } from 'express';
import * as profileController from './profile.controller.js';
import {
  authMiddleware,
  optionalAuthMiddleware,
  validateBody,
  validateParams,
} from '../../api/middlewares/index.js';
import { updateProfileSchema, usernameParamSchema } from '../../api/validators/index.js';

const router = Router();

// ─── Authenticated routes (must be BEFORE /:username) ──
router.get('/me', authMiddleware, profileController.getMyProfile);

router.put(
  '/me',
  authMiddleware,
  validateBody(updateProfileSchema),
  profileController.updateMyProfile,
);

// ─── Public routes ─────────────────────────────────────
router.get('/', optionalAuthMiddleware, profileController.searchProfiles);

router.get(
  '/:username',
  validateParams(usernameParamSchema),
  profileController.getByUsername,
);

export { router as profileRoutes };
