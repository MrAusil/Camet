import { Redis } from 'ioredis';
import { redisConfig } from '../config/index.js';
import { logger } from '../logging/index.js';

export class RedisService {
  private static instance: RedisService;
  private _client: Redis;

  private constructor() {
    this._client = new Redis({
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      db: redisConfig.db,
      maxRetriesPerRequest: redisConfig.maxRetriesPerRequest,
      retryStrategy(times: number): number | null {
        if (times > 10) return null;
        return Math.min(times * 200, 5000);
      },
      lazyConnect: true,
    });

    this._client.on('connect', () => {
      logger.info('✅ Redis connected successfully');
    });

    this._client.on('error', (error: Error) => {
      logger.error('❌ Redis connection error', { error: error.message });
    });

    this._client.on('close', () => {
      logger.warn('Redis connection closed');
    });

    this._client.on('reconnecting', () => {
      logger.info('Redis reconnecting...');
    });
  }

  static getInstance(): RedisService {
    if (!RedisService.instance) {
      RedisService.instance = new RedisService();
    }
    return RedisService.instance;
  }

  get client(): Redis {
    return this._client;
  }

  async connect(): Promise<void> {
    try {
      await this._client.connect();
    } catch (error) {
      logger.error('Failed to connect to Redis', {
        error: error instanceof Error ? error.message : String(error),
      });
      logger.warn('⚠️ Application will continue without Redis cache');
    }
  }

  async disconnect(): Promise<void> {
    await this._client.quit();
    logger.info('Redis disconnected');
  }

  async healthCheck(): Promise<boolean> {
    try {
      const result = await this._client.ping();
      return result === 'PONG';
    } catch {
      return false;
    }
  }
}
