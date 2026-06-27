import type { Server as SocketServer, Socket } from 'socket.io';
import { RoomManager } from './room.manager.js';
import { RedisService } from '../common/cache/index.js';
import { CacheKeys } from '../common/cache/index.js';
import { prisma } from '../common/database/index.js';
import { logger } from '../common/logging/index.js';
import { SocketEvents } from './event.registry.js';
import { registerMessageHandlers } from '../modules/messaging/message.socket.js';
import { registerPresenceHandlers } from '../modules/presence/presence.socket.js';

/**
 * Manages socket connections, heartbeats, reconnection, and presence tracking.
 * Each user can have multiple concurrent connections (multi-device).
 */
export class ConnectionManager {
  private rooms: RoomManager;
  private redis = RedisService.getInstance().client;

  constructor(public io: SocketServer) {
    this.rooms = new RoomManager(io);
  }

  getRoomManager(): RoomManager {
    return this.rooms;
  }

  /** Handle new socket connection */
  async handleConnect(socket: Socket): Promise<void> {
    const userId = socket.user.id;
    logger.info(`Socket connected: user=${userId} socket=${socket.id}`);

    // Join user's personal room
    this.rooms.joinUserRoom(socket.id, userId);

    // Track connection
    await this.rooms.trackConnection(userId, socket.id);

    // Auto-join user's active conversations
    await this.joinUserConversations(socket);

    // Set presence to online
    await this.setPresence(userId, 'online');

    // Register per-socket event handlers
    registerMessageHandlers(socket);
    registerPresenceHandlers(socket);

    // Handle disconnect
    socket.on(SocketEvents.DISCONNECT, () => {
      void this.handleDisconnect(socket);
    });
  }

  /** Handle socket disconnection */
  async handleDisconnect(socket: Socket): Promise<void> {
    const userId = socket.user.id;
    logger.info(`Socket disconnected: user=${userId} socket=${socket.id}`);

    // Remove tracked connection
    await this.rooms.removeConnection(userId, socket.id);

    // Only set offline if no more connections
    const hasOther = await this.rooms.hasActiveConnections(userId);
    if (!hasOther) {
      await this.setPresence(userId, 'offline');
      // Persist lastSeen to database
      await prisma.userPresence.upsert({
        where: { userId },
        update: { status: 'offline', lastSeenAt: new Date() },
        create: { userId, status: 'offline', lastSeenAt: new Date() },
      });
    }
  }

  /** Auto-join all active conversations for the user */
  private async joinUserConversations(socket: Socket): Promise<void> {
    try {
      const participants = await prisma.conversationParticipant.findMany({
        where: { userId: socket.user.id, archived: false },
        select: { conversationId: true },
      });

      for (const p of participants) {
        this.rooms.joinConversation(socket.id, p.conversationId);
      }

      logger.debug(`User ${socket.user.id} joined ${participants.length} conversation rooms`);
    } catch (error) {
      logger.error('Failed to auto-join conversations', { error: String(error) });
    }
  }

  /** Set user presence in Redis and broadcast */
  async setPresence(userId: number, status: string): Promise<void> {
    const presenceData = { userId, status, updatedAt: new Date().toISOString() };
    await this.redis.setex(CacheKeys.userPresence(userId), 600, JSON.stringify(presenceData));

    // Broadcast to all rooms the user belongs to
    const event = status === 'offline' ? SocketEvents.PRESENCE_STATUS : SocketEvents.PRESENCE_STATUS;
    this.rooms.emitToUser(userId, event, presenceData);
  }
}
