import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import { getSnapshots, getLatestSnapshot, generateSnapshot, getEventStats } from './warehouse.controller.js';

const router = Router();

router.use(authenticate, requireAdminRole('finance_admin', 'operations_admin', 'growth_admin'));

router.get('/snapshots', getSnapshots);
router.get('/snapshots/latest', getLatestSnapshot);
router.post('/snapshots/generate', requireAdminRole('operations_admin'), generateSnapshot);
router.get('/events/:eventType/stats', getEventStats);

export default router;
