import 'reflect-metadata';
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './common/config/index.js';
import { logger } from './common/logging/index.js';
import { PrismaService } from './common/database/index.js';
import { RedisService } from './common/cache/index.js';
import { createSocketServer, shutdownSocketServer } from './realtime/index.js';

async function bootstrap(): Promise<void> {
  const app = createApp();

  // ─── Connect Database ────────────────────────────────
  const prismaService = PrismaService.getInstance();
  await prismaService.connect();

  // ─── Connect Redis ───────────────────────────────────
  const redisService = RedisService.getInstance();
  await redisService.connect();

  // ─── Create HTTP Server & Attach Socket.io ───────────
  const httpServer = createServer(app);
  createSocketServer(httpServer);

  // ─── Start Server ────────────────────────────────────
  httpServer.listen(env.PORT, () => {
    logger.info(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║   🚀 CAMET Backend Server                        ║
║                                                  ║
║   Environment: ${env.NODE_ENV.padEnd(33)}║
║   Port:        ${String(env.PORT).padEnd(33)}║
║   API:         ${env.APP_URL}${env.API_PREFIX.padEnd(33 - env.APP_URL.length)}║
║   Docs:        ${`${env.APP_URL}/api/docs`.padEnd(33)}║
║   Socket.io:   ${`${env.APP_URL} (ws)`.padEnd(33)}║
║                                                  ║
╚══════════════════════════════════════════════════╝
    `);
  });

  // ─── Graceful Shutdown ───────────────────────────────
  const gracefulShutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received. Starting graceful shutdown...`);

    httpServer.close(async () => {
      logger.info('HTTP server closed');

      try {
        await shutdownSocketServer();
        await prismaService.disconnect();
        await redisService.disconnect();
        logger.info('All connections closed. Goodbye! 👋');
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown', {
          error: error instanceof Error ? error.message : String(error),
        });
        process.exit(1);
      }
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => void gracefulShutdown('SIGINT'));

  // ─── Unhandled Errors ────────────────────────────────
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection', {
      reason: reason instanceof Error ? reason.message : String(reason),
    });
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  });
}

bootstrap().catch((error: unknown) => {
  // eslint-disable-next-line no-console
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});
