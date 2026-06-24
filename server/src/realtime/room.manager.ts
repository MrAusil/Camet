import type { Server as SocketServer } from 'socket.io';
import { RedisService } from '../common/cache/index.js';
import { logger } from '../common/logging/index.js';

/**
 * Manages socket rooms by conversation ID and user-specific rooms.
 * Handles multi-device connections per user.
 */
export class RoomManager {
  private redis = RedisService.getInstance().client;

  constructor(private io: SocketServer) {}

  /** Join a user's personal room (for notifications, presence) */
  joinUserRoom(socketId: string, userId: number): void {
    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      void socket.join(`user:${userId}`);
      logger.debug(`Socket ${socketId} joined room user:${userId}`);
    }
  }

  /** Join a conversation room */
  joinConversation(socketId: string, conversationId: number): void {
    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      void socket.join(`conv:${conversationId}`);
      logger.debug(`Socket ${socketId} joined room conv:${conversationId}`);
    }
  }

  /** Leave a conversation room */
  leaveConversation(socketId: string, conversationId: number): void {
    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      void socket.leave(`conv:${conversationId}`);
    }
  }

  /** Emit to all sockets in a conversation room */
  emitToConversation(conversationId: number, event: string, data: unknown): void {
    this.io.to(`conv:${conversationId}`).emit(event, data);
  }

  /** Emit to a specific user (all their devices) */
  emitToUser(userId: number, event: string, data: unknown): void {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  /** Track socket connection in Redis for multi-instance support */
  async trackConnection(userId: number, socketId: string): Promise<void> {
    await this.redis.sadd(`sockets:${userId}`, socketId);
    await this.redis.expire(`sockets:${userId}`, 86400);
  }

  /** Remove socket from tracked connections */
  async removeConnection(userId: number, socketId: string): Promise<void> {
    await this.redis.srem(`sockets:${userId}`, socketId);
  }

  /** Check if user has any active connections */
  async hasActiveConnections(userId: number): Promise<boolean> {
    const count = await this.redis.scard(`sockets:${userId}`);
    return count > 0;
  }

  /** Get count of active connections for a user */
  async getConnectionCount(userId: number): Promise<number> {
    return this.redis.scard(`sockets:${userId}`);
  }
}
