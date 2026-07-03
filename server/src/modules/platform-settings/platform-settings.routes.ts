import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  getAllSettings,
  getPublicSettings,
  getSetting,
  updateSetting,
  deleteSetting,
} from './platform-settings.controller.js';

const router = Router();

// Public settings — no auth required
router.get('/public', getPublicSettings);

// Admin-only routes
router.use(authenticate, requireAdminRole('super_admin', 'operations_admin'));

router.get('/', getAllSettings);
router.get('/:key', getSetting);
router.put('/:key', updateSetting);
router.delete('/:key', deleteSetting);

export default router;
