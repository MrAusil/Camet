import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  getTopRanked,
  getEntityRank,
  triggerRecompute,
  getRankingConfigs,
  upsertRankingConfig,
} from './ranking.controller.js';

const router = Router();

// Public read endpoints
router.get('/top/:entityType', getTopRanked);
router.get('/:entityType/:entityId', getEntityRank);

// Admin endpoints
router.post('/recompute/:entityType', authenticate, requireAdminRole('operations_admin'), triggerRecompute);
router.get('/configs', authenticate, requireAdminRole('operations_admin'), getRankingConfigs);
router.post('/configs', authenticate, requireAdminRole('operations_admin'), upsertRankingConfig);

export default router;
