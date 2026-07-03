import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import { queryLogs, getEntityHistory, getAuditStats } from './audit.controller.js';

const router = Router();

router.use(authenticate, requireAdminRole('super_admin', 'operations_admin', 'finance_admin'));

router.get('/logs', queryLogs);
router.get('/logs/entity/:entityType/:entityId', getEntityHistory);
router.get('/stats', getAuditStats);

export default router;
