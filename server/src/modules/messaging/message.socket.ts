import type { Socket } from 'socket.io';
import { MessageService } from './message.service.js';
import { SocketEvents } from '../../realtime/event.registry.js';
import { getConnectionManager } from '../../realtime/socket.server.js';
import { RedisService } from '../../common/cache/index.js';
import { CacheKeys } from '../../common/cache/index.js';
import { logger } from '../../common/logging/index.js';

const messageSvc = new MessageService();

/**
 * Register socket event handlers for real-time messaging.
 * Called per-socket on connection.
 */
export function registerMessageHandlers(socket: Socket): void {
  const rooms = getConnectionManager().getRoomManager();
  const redis = RedisService.getInstance().client;

  // Send message
  socket.on(SocketEvents.MESSAGE_SEND, async (data: {
    conversationId: number; content: string; messageType?: string;
    replyToId?: number; threadId?: number; attachmentIds?: number[];
  }) => {
    try {
      const message = await messageSvc.send(data.conversationId, socket.user.id, data);
      rooms.emitToConversation(data.conversationId, SocketEvents.MESSAGE_CREATED, message);
    } catch (error) {
      socket.emit(SocketEvents.ERROR, { event: 'message:send', error: String(error) });
    }
  });

  // Typing indicators
  socket.on(SocketEvents.TYPING_START, async (data: { conversationId: number }) => {
    const key = CacheKeys.typing(data.conversationId, socket.user.id);
    await redis.setex(key, 10, '1');
    socket.to(`conv:${data.conversationId}`).emit(SocketEvents.TYPING_UPDATE, {
      conversationId: data.conversationId,
      userId: socket.user.id,
      typing: true,
    });
  });

  socket.on(SocketEvents.TYPING_STOP, async (data: { conversationId: number }) => {
    const key = CacheKeys.typing(data.conversationId, socket.user.id);
    await redis.del(key);
    socket.to(`conv:${data.conversationId}`).emit(SocketEvents.TYPING_UPDATE, {
      conversationId: data.conversationId,
      userId: socket.user.id,
      typing: false,
    });
  });

  // Mark conversation as read
  socket.on(SocketEvents.CONVERSATION_MARK_READ, async (data: { conversationId: number }) => {
    try {
      await messageSvc.markRead(data.conversationId, socket.user.id);
    } catch (error) {
      logger.error('Mark read failed', { error: String(error) });
    }
  });
}
