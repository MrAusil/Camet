import type { Socket } from 'socket.io';
import { PresenceService } from './presence.service.js';
import { SocketEvents } from '../../realtime/event.registry.js';
import { getConnectionManager } from '../../realtime/socket.server.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { DomainEvent } from '../../common/events/index.js';
import { logger } from '../../common/logging/index.js';

const presenceSvc = new PresenceService();

/** Register presence socket handlers per socket */
export function registerPresenceHandlers(socket: Socket): void {
  const rooms = getConnectionManager().getRoomManager();

  // Status update
  socket.on(SocketEvents.PRESENCE_UPDATE, async (data: { status: string; customMessage?: string }) => {
    try {
      const presence = await presenceSvc.setStatus(socket.user.id, data.status, data.customMessage);
      rooms.emitToUser(socket.user.id, SocketEvents.PRESENCE_STATUS, presence);
    } catch (error) {
      logger.error('Presence update failed', { error: String(error) });
    }
  });

  // Subscribe to presence of specific users
  socket.on(SocketEvents.PRESENCE_SUBSCRIBE, async (data: { userIds: number[] }) => {
    try {
      const presences = await presenceSvc.getBulk(data.userIds);
      socket.emit(SocketEvents.PRESENCE_STATUS, { users: presences });
    } catch (error) {
      logger.error('Presence subscribe failed', { error: String(error) });
    }
  });
}

/** Initialize global presence event listeners */
export function initPresenceListeners(): void {
  eventBus.on(EventTypes.USER_ONLINE, (event: DomainEvent<unknown>) => {
    try {
      const payload = event.payload as { userId?: number } | undefined;
      if (!payload?.userId) return;
      const rooms = getConnectionManager().getRoomManager();
      rooms.emitToUser(payload.userId, SocketEvents.PRESENCE_STATUS, { userId: payload.userId, status: 'online' });
    } catch {
      // Swallow — socket may not be ready
    }
  });
}
