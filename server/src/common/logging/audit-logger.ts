import { logger } from './logger.js';

export interface AuditLogEntry {
  action: string;
  userId?: number | string;
  targetId?: number | string;
  targetType?: string;
  ip?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

export class AuditLogger {
  static log(entry: AuditLogEntry): void {
    logger.info('AUDIT', {
      audit: true,
      ...entry,
      timestamp: new Date().toISOString(),
    });
  }

  static authEvent(
    action: 'login' | 'logout' | 'register' | 'password_reset' | 'email_verified' | 'token_refresh' | 'login_failed',
    userId: number | string | undefined,
    ip?: string,
    metadata?: Record<string, unknown>,
  ): void {
    AuditLogger.log({
      action: `auth.${action}`,
      userId,
      ip,
      metadata,
    });
  }

  static roleChange(
    userId: number | string,
    oldRole: string,
    newRole: string,
    changedBy: number | string,
  ): void {
    AuditLogger.log({
      action: 'user.role_change',
      userId,
      targetType: 'user',
      metadata: { oldRole, newRole, changedBy },
    });
  }

  static resourceAccess(
    action: string,
    userId: number | string,
    targetType: string,
    targetId: number | string,
    metadata?: Record<string, unknown>,
  ): void {
    AuditLogger.log({
      action,
      userId,
      targetId,
      targetType,
      metadata,
    });
  }
}
