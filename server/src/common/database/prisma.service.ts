import { PrismaClient } from '@prisma/client';
import { logger } from '../logging/index.js';
import { env } from '../config/index.js';

export class PrismaService {
  private static instance: PrismaService;
  private _client: PrismaClient;

  private constructor() {
    this._client = new PrismaClient({
      log:
        env.NODE_ENV === 'development'
          ? [
              { level: 'query', emit: 'event' },
              { level: 'error', emit: 'stdout' },
              { level: 'warn', emit: 'stdout' },
            ]
          : [{ level: 'error', emit: 'stdout' }],
    });

    // Query logging in development
    if (env.NODE_ENV === 'development') {
      this._client.$on('query' as never, (e: { query: string; duration: number }) => {
        logger.debug(`Prisma Query: ${e.query}`, { duration: `${e.duration}ms` });
      });
    }

    // Soft-delete middleware: filter out soft-deleted records by default
    this._client.$use(async (params, next) => {
      // For User model, filter soft-deleted records
      if (params.model === 'User') {
        if (params.action === 'findMany' || params.action === 'findFirst') {
          if (!params.args) params.args = {};
          if (!params.args.where) params.args.where = {};
          if (params.args.where.deletedAt === undefined) {
            params.args.where.deletedAt = null;
          }
        }

        if (params.action === 'findUnique' || params.action === 'findFirst') {
          // Convert findUnique to findFirst to allow adding deletedAt filter
          if (params.action === 'findUnique') {
            params.action = 'findFirst';
            const where = params.args?.where ?? {};
            params.args = { ...params.args, where: { ...where, deletedAt: null } };
          }
        }
      }

      return next(params);
    });
  }

  static getInstance(): PrismaService {
    if (!PrismaService.instance) {
      PrismaService.instance = new PrismaService();
    }
    return PrismaService.instance;
  }

  get client(): PrismaClient {
    return this._client;
  }

  async connect(): Promise<void> {
    try {
      await this._client.$connect();
      logger.info('✅ Database connected successfully');
    } catch (error) {
      logger.error('❌ Database connection failed', { error });
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    await this._client.$disconnect();
    logger.info('Database disconnected');
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this._client.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

// Export singleton client for convenience
export const prisma = PrismaService.getInstance().client;
