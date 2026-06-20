import type { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../../common/errors/index.js';
import type { UserRole } from '../../common/types/index.js';

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ForbiddenError(
          `This action requires one of the following roles: ${allowedRoles.join(', ')}`,
        ),
      );
      return;
    }

    next();
  };
}

export function requireAdmin() {
  return requireRole('admin' as UserRole, 'super_admin' as UserRole);
}

export function requireModerator() {
  return requireRole(
    'moderator' as UserRole,
    'admin' as UserRole,
    'super_admin' as UserRole,
  );
}
