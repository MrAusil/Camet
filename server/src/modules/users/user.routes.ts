import { Router } from 'express';
import * as userController from './user.controller.js';
import {
  authMiddleware,
  requireAdmin,
  requireOwnership,
  validateBody,
  validateQuery,
  validateParams,
} from '../../api/middlewares/index.js';
import {
  updateUserSchema,
  listUsersSchema,
  uuidParamSchema,
} from '../../api/validators/index.js';

const router = Router();

// All user routes require authentication
router.use(authMiddleware);

router.get('/me', userController.getMe);
router.get('/stats', requireAdmin(), userController.getStats);

router.get(
  '/',
  requireAdmin(),
  validateQuery(listUsersSchema),
  userController.listUsers,
);

router.get(
  '/:uuid',
  validateParams(uuidParamSchema),
  userController.getByUuid,
);

router.patch(
  '/:uuid',
  validateParams(uuidParamSchema),
  requireOwnership('uuid'),
  validateBody(updateUserSchema),
  userController.updateUser,
);

router.delete(
  '/:uuid',
  validateParams(uuidParamSchema),
  requireOwnership('uuid'),
  userController.deactivateUser,
);

export { router as userRoutes };
