import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  getNetwork, getAllCampusStats, getCampusRelationships, createRelationship,
  activateRelationship, deactivateRelationship, getCampusAnalytics, generateSnapshot,
} from './campus-network.controller.js';

const router = Router();

// Public
router.get('/network', getNetwork);
router.get('/stats', getAllCampusStats);
router.get('/:campusId/relationships', getCampusRelationships);
router.get('/:campusId/analytics', getCampusAnalytics);

// Admin
router.post('/relationships', authenticate, requireAdminRole('operations_admin'), createRelationship);
router.patch('/relationships/:id/activate', authenticate, requireAdminRole('operations_admin'), activateRelationship);
router.patch('/relationships/:id/deactivate', authenticate, requireAdminRole('operations_admin'), deactivateRelationship);
router.post('/:campusId/snapshot', authenticate, requireAdminRole('operations_admin'), generateSnapshot);

export default router;
