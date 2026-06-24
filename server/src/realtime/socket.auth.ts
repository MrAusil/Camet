import type { Socket } from 'socket.io';
import { TokenUtil } from '../common/utils/index.js';
import type { SocketUser } from '../common/types/index.js';
import { logger } from '../common/logging/index.js';

// Extend Socket.io socket to carry user context
declare module 'socket.io' {
  interface Socket {
    user: SocketUser;
  }
}

/**
 * Socket.io authentication middleware.
 * Extracts JWT from handshake auth.token, verifies, and attaches user.
 */
export function socketAuthMiddleware(socket: Socket, next: (err?: Error) => void): void {
  try {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const payload = TokenUtil.verifyAccessToken(token);
    socket.user = {
      id: payload.userId,
      uuid: payload.uuid,
      email: payload.email,
      role: payload.role,
    };

    logger.debug(`Socket authenticated: user=${payload.userId}`);
    next();
  } catch (error) {
    logger.warn('Socket auth failed', { error: String(error) });
    next(new Error('Invalid or expired token'));
  }
}
