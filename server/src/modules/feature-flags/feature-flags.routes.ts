import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  getAllFlags,
  evaluateFlag,
  createFlag,
  toggleFlag,
  killSwitch,
  setOverride,
  removeOverride,
} from './feature-flags.controller.js';

const router = Router();

// Evaluation — authenticated users
router.get('/:key/evaluate', authenticate, evaluateFlag);

// Admin-only management
router.use(authenticate, requireAdminRole('super_admin', 'operations_admin', 'growth_admin'));

router.get('/', getAllFlags);
router.post('/', createFlag);
router.patch('/:key/toggle', toggleFlag);
router.post('/:key/kill-switch', killSwitch);
router.post('/:key/overrides', setOverride);
router.delete('/:key/overrides', removeOverride);

export default router;
