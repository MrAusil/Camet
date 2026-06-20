import type { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../../common/errors/index.js';
import { UserRole } from '../../common/types/index.js';

/**
 * Ensures the authenticated user can only access their own resources,
 * unless they have admin/moderator privileges.
 */
export function requireOwnership(paramName: string = 'uuid') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    const resourceUuid = req.params[paramName];
    const isOwner = req.user.uuid === resourceUuid;
    const isPrivileged = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.MODERATOR].includes(
      req.user.role,
    );

    if (!isOwner && !isPrivileged) {
      next(new ForbiddenError('You can only access your own resources'));
      return;
    }

    next();
  };
}
