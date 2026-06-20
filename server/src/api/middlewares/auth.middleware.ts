import type { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../../common/errors/index.js';
import { TokenUtil } from '../../common/utils/index.js';
import type { AuthenticatedUser } from '../../common/types/index.js';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedError('No authorization header provided');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Invalid authorization format. Use: Bearer <token>');
    }

    const token = authHeader.slice(7);
    if (!token) {
      throw new UnauthorizedError('No token provided');
    }

    const payload = TokenUtil.verifyAccessToken(token);

    req.user = {
      id: payload.userId,
      uuid: payload.uuid,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Optional auth — does NOT throw if no token is present.
 * Sets req.user if a valid token is found.
 */
export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      if (token) {
        const payload = TokenUtil.verifyAccessToken(token);
        req.user = {
          id: payload.userId,
          uuid: payload.uuid,
          email: payload.email,
          role: payload.role,
        };
      }
    }
  } catch {
    // Silently ignore invalid tokens for optional auth
  }

  next();
}
