import { Server as SocketServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import type { Server as HTTPServer } from 'node:http';
import { Redis } from 'ioredis';
import { redisConfig } from '../common/config/index.js';
import { env } from '../common/config/index.js';
import { logger } from '../common/logging/index.js';
import { socketAuthMiddleware } from './socket.auth.js';
import { ConnectionManager } from './connection.manager.js';
import { initNotificationSocket } from '../modules/notifications/notification.socket.js';
import { initPresenceListeners } from '../modules/presence/presence.socket.js';
import { ActivityStreamService } from '../modules/activity-streaming/stream.service.js';

let ioInstance: SocketServer | null = null;
let connectionManager: ConnectionManager | null = null;

/**
 * Create and configure the Socket.io server.
 * Attaches to the existing HTTP server.
 * Uses Redis adapter for horizontal scaling.
 */
export function createSocketServer(httpServer: HTTPServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: env.FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 20000,
    connectionStateRecovery: {
      maxDisconnectionDuration: 120000,
      skipMiddlewares: false,
    },
    transports: ['websocket', 'polling'],
  });

  // Redis adapter for multi-instance scaling
  try {
    const pubClient = new Redis({
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      db: redisConfig.db,
    });
    const subClient = pubClient.duplicate();

    io.adapter(createAdapter(pubClient, subClient));
    logger.info('✅ Socket.io Redis adapter connected');
  } catch (error) {
    logger.warn('⚠️ Socket.io Redis adapter failed, using in-memory adapter', { error: String(error) });
  }

  // Authentication middleware
  io.use(socketAuthMiddleware);

  // Connection handler
  connectionManager = new ConnectionManager(io);

  io.on('connection', (socket) => {
    void connectionManager!.handleConnect(socket);
  });

  ioInstance = io;

  // Initialize global event listeners
  initNotificationSocket();
  initPresenceListeners();
  new ActivityStreamService().registerEventListeners();

  logger.info('✅ Socket.io server initialized');

  return io;
}

/** Get the Socket.io server instance */
export function getIO(): SocketServer {
  if (!ioInstance) throw new Error('Socket.io not initialized');
  return ioInstance;
}

/** Get the connection manager instance */
export function getConnectionManager(): ConnectionManager {
  if (!connectionManager) throw new Error('ConnectionManager not initialized');
  return connectionManager;
}

/** Gracefully shut down Socket.io */
export async function shutdownSocketServer(): Promise<void> {
  if (ioInstance) {
    await new Promise<void>((resolve) => {
      ioInstance!.close(() => {
        logger.info('Socket.io server closed');
        resolve();
      });
    });
  }
}
