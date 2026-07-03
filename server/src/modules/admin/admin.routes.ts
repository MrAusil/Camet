import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from './admin-rbac.middleware.js';
import {
  getDashboard,
  listUsers,
  getUserDetail,
  banUser,
  unbanUser,
  suspendUser,
  bulkAction,
  listAdmins,
  createAdmin,
  updateAdminRole,
  deactivateAdmin,
  getActivityLog,
  getRolePermissions,
  addRolePermission,
  removeRolePermission,
} from './admin.controller.js';

const router = Router();

// All admin routes require authentication + admin role check
router.use(authenticate, requireAdminRole('support_agent'));

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.get('/users', listUsers);
router.get('/users/:id', getUserDetail);
router.post('/users/bulk-action', requireAdminRole('operations_admin'), bulkAction);
router.post('/users/:id/ban', requireAdminRole('moderator'), banUser);
router.post('/users/:id/unban', requireAdminRole('moderator'), unbanUser);
router.post('/users/:id/suspend', requireAdminRole('moderator'), suspendUser);

// Admin user management (super_admin only)
router.get('/admins', requireAdminRole('super_admin'), listAdmins);
router.post('/admins', requireAdminRole('super_admin'), createAdmin);
router.patch('/admins/:id/role', requireAdminRole('super_admin'), updateAdminRole);
router.post('/admins/:id/deactivate', requireAdminRole('super_admin'), deactivateAdmin);

// Activity log
router.get('/activity-log', getActivityLog);

// Role permissions (super_admin only)
router.get('/roles/:role/permissions', getRolePermissions);
router.post('/roles/:role/permissions', requireAdminRole('super_admin'), addRolePermission);
router.delete('/roles/:role/permissions/:permission', requireAdminRole('super_admin'), removeRolePermission);

export default router;
