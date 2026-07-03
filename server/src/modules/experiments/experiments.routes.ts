import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  listExperiments, createExperiment, startExperiment, pauseExperiment,
  concludeExperiment, assignUser, recordConversion, getResults,
} from './experiments.controller.js';

const router = Router();

// Authenticated user endpoints
router.get('/:id/assign', authenticate, assignUser);
router.post('/:id/convert', authenticate, recordConversion);

// Admin endpoints
router.get('/', authenticate, requireAdminRole('growth_admin'), listExperiments);
router.post('/', authenticate, requireAdminRole('growth_admin'), createExperiment);
router.post('/:id/start', authenticate, requireAdminRole('growth_admin'), startExperiment);
router.post('/:id/pause', authenticate, requireAdminRole('growth_admin'), pauseExperiment);
router.post('/:id/conclude', authenticate, requireAdminRole('growth_admin'), concludeExperiment);
router.get('/:id/results', authenticate, requireAdminRole('growth_admin'), getResults);

export default router;
