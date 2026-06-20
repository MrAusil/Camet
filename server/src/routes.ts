import { Router } from 'express';
import { authRoutes } from './modules/auth/index.js';
import { userRoutes } from './modules/users/index.js';
import { profileRoutes } from './modules/profiles/index.js';
import { collegeRoutes } from './modules/colleges/index.js';
import { healthRoutes } from './modules/health/health.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/profiles', profileRoutes);
router.use('/colleges', collegeRoutes);

export { router as apiRoutes };
