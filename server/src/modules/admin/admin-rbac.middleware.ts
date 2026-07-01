import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PrismaService } from '../../common/database/index.js';
import { logger } from '../../common/logging/index.js';
import type { AdminRole } from '@prisma/client';

// Role hierarchy: higher index = more permissions
const ROLE_HIERARCHY: AdminRole[] = [
  'support_agent',
  'moderator',
  'finance_admin',
  'operations_admin',
  'growth_admin',
  'super_admin',
];

function getRoleLevel(role: AdminRole): number {
  return ROLE_HIERARCHY.indexOf(role);
}

function hasMinimumRole(userRole: AdminRole, requiredRole: AdminRole): boolean {
  return getRoleLevel(userRole) >= getRoleLevel(requiredRole);
}

// ─── Admin Auth Middleware ────────────────────────────────────────────────────

/**
 * Verifies that the authenticated user has an admin record and that it is active.
 * Attaches the admin user to `req.adminUser`.
 */
export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user?.id) {
      res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Authentication required' });
      return;
    }

    const db = PrismaService.getInstance().getClient();
    const adminUser = await db.adminUser.findUnique({
      where: { userId: req.user.id },
    });

    if (!adminUser || !adminUser.isActive) {
      res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Admin access required' });
      return;
    }

    req.adminUser = adminUser;
    next();
  } catch (err) {
    logger.error('Admin auth middleware error', { error: err });
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, message: 'Internal error' });
  }
}

// ─── Role-Based Access Control ────────────────────────────────────────────────

/**
 * Requires at least one of the specified admin roles.
 * Also calls requireAdmin internally so no need to chain both.
 */
export function requireAdminRole(...roles: AdminRole[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.id) {
        res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Authentication required' });
        return;
      }

      const db = PrismaService.getInstance().getClient();
      const adminUser = await db.adminUser.findUnique({
        where: { userId: req.user.id },
      });

      if (!adminUser || !adminUser.isActive) {
        res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Admin access required' });
        return;
      }

      // super_admin always passes
      if (adminUser.role === 'super_admin') {
        req.adminUser = adminUser;
        next();
        return;
      }

      // Check if user has any of the required roles
      const hasRole = roles.some((requiredRole) =>
        hasMinimumRole(adminUser.role, requiredRole),
      );

      if (!hasRole) {
        logger.warn('Admin role insufficient', {
          userId: req.user.id,
          userRole: adminUser.role,
          requiredRoles: roles,
          path: req.path,
        });
        res.status(StatusCodes.FORBIDDEN).json({
          success: false,
          message: `Insufficient admin role. Required: ${roles.join(' or ')}`,
        });
        return;
      }

      req.adminUser = adminUser;
      next();
    } catch (err) {
      logger.error('Admin RBAC middleware error', { error: err });
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, message: 'Internal error' });
    }
  };
}

// ─── Permission-Based Access Control ─────────────────────────────────────────

/**
 * Requires a specific granular permission string (in addition to admin role).
 */
export function requirePermission(permission: string) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminUser = req.adminUser;

      if (!adminUser) {
        res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Admin access required' });
        return;
      }

      // super_admin has all permissions
      if (adminUser.role === 'super_admin') {
        next();
        return;
      }

      // Check inline permissions array
      if (adminUser.permissions.includes(permission)) {
        next();
        return;
      }

      // Check role permissions table
      const db = PrismaService.getInstance().getClient();
      const rolePermission = await db.adminRolePermission.findUnique({
        where: { role_permission: { role: adminUser.role, permission } },
      });

      if (!rolePermission) {
        res.status(StatusCodes.FORBIDDEN).json({
          success: false,
          message: `Missing permission: ${permission}`,
        });
        return;
      }

      next();
    } catch (err) {
      logger.error('Permission middleware error', { error: err });
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, message: 'Internal error' });
    }
  };
}

// ─── Type Augmentation ────────────────────────────────────────────────────────

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      adminUser?: {
        id: number;
        userId: number;
        role: AdminRole;
        isActive: boolean;
        permissions: string[];
      };
    }
  }
}
