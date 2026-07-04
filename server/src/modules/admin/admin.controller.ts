import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AdminService } from './admin.service.js';
import type { AdminRole } from '@prisma/client';

const service = new AdminService();

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin superpanel — platform management (admin only)
 */

// ─── Dashboard ────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Get admin dashboard statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 */
export async function getDashboard(_req: Request, res: Response): Promise<void> {
  const stats = await service.getDashboardStats();
  res.json({ success: true, data: stats });
}

// ─── Users ────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List all users with admin filters
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: campusId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User list
 */
export async function listUsers(req: Request, res: Response): Promise<void> {
  const { page, limit, search, status, campusId, sortBy, sortOrder, startDate, endDate } =
    req.query as Record<string, string>;

  const result = await service.listUsers({
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
    search,
    status,
    campusId: campusId ? parseInt(campusId) : undefined,
    sortBy,
    sortOrder: sortOrder as 'asc' | 'desc' | undefined,
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
  });

  res.json({ success: true, ...result });
}

/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     summary: Get detailed user profile
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User details
 */
export async function getUserDetail(req: Request, res: Response): Promise<void> {
  const userId = parseInt(req.params['id'] ?? '');
  const user = await service.getUserDetail(userId);
  res.json({ success: true, data: user });
}

/**
 * @swagger
 * /admin/users/{id}/ban:
 *   post:
 *     summary: Ban a user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: User banned
 */
export async function banUser(req: Request, res: Response): Promise<void> {
  const userId = parseInt(req.params['id'] ?? '');
  const { reason } = req.body as { reason: string };
  await service.banUser(userId, reason, req.user?.id, req.ip ?? undefined);
  res.json({ success: true, message: 'User banned successfully' });
}

/**
 * @swagger
 * /admin/users/{id}/unban:
 *   post:
 *     summary: Unban a user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User unbanned
 */
export async function unbanUser(req: Request, res: Response): Promise<void> {
  const userId = parseInt(req.params['id'] ?? '');
  await service.unbanUser(userId, req.user?.id);
  res.json({ success: true, message: 'User unbanned successfully' });
}

/**
 * @swagger
 * /admin/users/{id}/suspend:
 *   post:
 *     summary: Suspend a user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: User suspended
 */
export async function suspendUser(req: Request, res: Response): Promise<void> {
  const userId = parseInt(req.params['id'] ?? '');
  const { reason } = req.body as { reason: string };
  await service.suspendUser(userId, reason, req.user?.id);
  res.json({ success: true, message: 'User suspended' });
}

/**
 * @swagger
 * /admin/users/bulk-action:
 *   post:
 *     summary: Perform a bulk action on multiple users
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [ids, action]
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *               action:
 *                 type: string
 *                 enum: [ban, unban, suspend]
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Bulk action result
 */
export async function bulkAction(req: Request, res: Response): Promise<void> {
  const { ids, action, reason } = req.body as { ids: number[]; action: string; reason?: string };

  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'ids must be a non-empty array' });
    return;
  }

  if (ids.length > 500) {
    res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Maximum 500 users per bulk action' });
    return;
  }

  const result = await service.bulkAction({ ids, action, reason }, req.user?.id);
  res.json({ success: true, data: result });
}

// ─── Admin Users ──────────────────────────────────────────────────────────────

/**
 * @swagger
 * /admin/admins:
 *   get:
 *     summary: List admin users
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin users list
 */
export async function listAdmins(req: Request, res: Response): Promise<void> {
  const { page, limit, role, isActive, search } = req.query as Record<string, string>;

  const result = await service.listAdmins({
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
    role: role as AdminRole | undefined,
    isActive: isActive !== undefined ? isActive === 'true' : undefined,
    search,
  });

  res.json({ success: true, ...result });
}

/**
 * @swagger
 * /admin/admins:
 *   post:
 *     summary: Create an admin user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, role]
 *             properties:
 *               userId:
 *                 type: integer
 *               role:
 *                 type: string
 *                 enum: [support_agent, moderator, finance_admin, operations_admin, growth_admin, super_admin]
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Admin user created
 */
export async function createAdmin(req: Request, res: Response): Promise<void> {
  const { userId, role, permissions } = req.body as {
    userId: number;
    role: AdminRole;
    permissions?: string[];
  };

  const admin = await service.createAdminUser(userId, role, permissions, req.user?.id);
  res.status(StatusCodes.CREATED).json({ success: true, data: admin });
}

/**
 * @swagger
 * /admin/admins/{id}/role:
 *   patch:
 *     summary: Update an admin user's role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: Role updated
 */
export async function updateAdminRole(req: Request, res: Response): Promise<void> {
  const adminId = parseInt(req.params['id'] ?? '');
  const { role } = req.body as { role: AdminRole };
  await service.updateAdminRole(adminId, role, req.user?.id);
  res.json({ success: true, message: 'Role updated' });
}

/**
 * @swagger
 * /admin/admins/{id}/deactivate:
 *   post:
 *     summary: Deactivate an admin user
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Admin deactivated
 */
export async function deactivateAdmin(req: Request, res: Response): Promise<void> {
  const adminId = parseInt(req.params['id'] ?? '');
  await service.deactivateAdminUser(adminId, req.user?.id);
  res.json({ success: true, message: 'Admin user deactivated' });
}

// ─── Activity Log ─────────────────────────────────────────────────────────────

/**
 * @swagger
 * /admin/activity-log:
 *   get:
 *     summary: Get admin activity log
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: adminUserId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Activity log entries
 */
export async function getActivityLog(req: Request, res: Response): Promise<void> {
  const { adminUserId, page, limit } = req.query as Record<string, string>;
  const result = await service.getActivityLog(
    adminUserId ? parseInt(adminUserId) : undefined,
    page ? parseInt(page) : 1,
    limit ? parseInt(limit) : 50,
  );
  res.json({ success: true, ...result });
}

// ─── Role Permissions ─────────────────────────────────────────────────────────

/**
 * @swagger
 * /admin/roles/{role}/permissions:
 *   get:
 *     summary: Get permissions for a role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Role permissions
 */
export async function getRolePermissions(req: Request, res: Response): Promise<void> {
  const role = req.params['id'] ?? '' as AdminRole;
  const permissions = await service.listRolePermissions(role);
  res.json({ success: true, data: permissions });
}

/**
 * @swagger
 * /admin/roles/{role}/permissions:
 *   post:
 *     summary: Add a permission to a role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [permission]
 *             properties:
 *               permission:
 *                 type: string
 *     responses:
 *       201:
 *         description: Permission added
 */
export async function addRolePermission(req: Request, res: Response): Promise<void> {
  const role = req.params['id'] ?? '' as AdminRole;
  const { permission } = req.body as { permission: string };
  await service.addRolePermission(role, permission);
  res.status(StatusCodes.CREATED).json({ success: true, message: 'Permission added' });
}

/**
 * @swagger
 * /admin/roles/{role}/permissions/{permission}:
 *   delete:
 *     summary: Remove a permission from a role
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Permission removed
 */
export async function removeRolePermission(req: Request, res: Response): Promise<void> {
  const role = req.params['id'] ?? '' as AdminRole;
  const { permission } = req.params;
  await service.removeRolePermission(role, permission);
  res.json({ success: true, message: 'Permission removed' });
}
