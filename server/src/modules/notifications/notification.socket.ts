import { eventBus, EventTypes } from '../../common/events/index.js';
import type { DomainEvent } from '../../common/events/index.js';
import { getConnectionManager } from '../../realtime/socket.server.js';
import { SocketEvents } from '../../realtime/event.registry.js';
import { NotificationService } from './notification.service.js';
import { logger } from '../../common/logging/index.js';

const notifSvc = new NotificationService();

/**
 * Real-time notification push to connected users.
 * Listens for NOTIFICATION_CREATED events and pushes via Socket.io.
 */
export function initNotificationSocket(): void {
  eventBus.on(EventTypes.NOTIFICATION_CREATED, (event: DomainEvent<unknown>) => {
    try {
      const payload = event.payload as { notificationId?: number; userId?: number } | undefined;
      if (!payload?.userId || !payload.notificationId) return;

      const rooms = getConnectionManager().getRoomManager();
      rooms.emitToUser(payload.userId, SocketEvents.NOTIFICATION_CREATED, { notificationId: payload.notificationId });

      // Also push updated count
      void notifSvc.getUnreadCount(payload.userId).then((count) => {
        rooms.emitToUser(payload.userId!, SocketEvents.NOTIFICATION_COUNT, { unreadCount: count });
      });
    } catch (error) {
      logger.error('Notification socket push failed', { error: String(error) });
    }
  });
}
