import { Router } from 'express';
import * as authController from './auth.controller.js';
import { validateBody } from '../../api/middlewares/index.js';
import { authMiddleware, authRateLimiter } from '../../api/middlewares/index.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../../api/validators/index.js';

const router = Router();

router.post(
  '/register',
  authRateLimiter,
  validateBody(registerSchema),
  authController.register,
);

router.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  authController.login,
);

router.post(
  '/logout',
  authMiddleware,
  authController.logout,
);

router.post(
  '/refresh',
  validateBody(refreshTokenSchema),
  authController.refreshTokens,
);

router.post(
  '/verify-email',
  validateBody(verifyEmailSchema),
  authController.verifyEmail,
);

router.post(
  '/forgot-password',
  authRateLimiter,
  validateBody(forgotPasswordSchema),
  authController.forgotPassword,
);

router.post(
  '/reset-password',
  authRateLimiter,
  validateBody(resetPasswordSchema),
  authController.resetPassword,
);

export { router as authRoutes };
