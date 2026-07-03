import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  submitRequest, getMyRequests, getRequestStatus, listAllRequests,
  processRequest, recordConsent, getMyConsents, createLegalHold, releaseLegalHold,
} from './compliance.controller.js';

const router = Router();

// User self-service
router.post('/requests', authenticate, submitRequest);
router.get('/requests', authenticate, getMyRequests);
router.get('/requests/:id', authenticate, getRequestStatus);
router.post('/consent', authenticate, recordConsent);
router.get('/consent', authenticate, getMyConsents);

// Admin
router.get('/admin/requests', authenticate, requireAdminRole('operations_admin'), listAllRequests);
router.patch('/admin/requests/:id', authenticate, requireAdminRole('operations_admin'), processRequest);
router.post('/admin/legal-holds', authenticate, requireAdminRole('super_admin'), createLegalHold);
router.patch('/admin/legal-holds/:id/release', authenticate, requireAdminRole('super_admin'), releaseLegalHold);

export default router;
