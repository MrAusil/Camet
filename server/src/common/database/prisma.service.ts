import { PrismaClient, Prisma } from '@prisma/client';
import { logger } from '../logging/index.js';
import { env } from '../config/index.js';

export class PrismaService {
  private static instance: PrismaService;
  private _client: PrismaClient;

  private constructor() {
    const baseClient = new PrismaClient({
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
      baseClient.$on('query', (e: Prisma.QueryEvent) => {
        logger.debug(`Prisma Query: ${e.query}`, { duration: `${e.duration}ms` });
      });
    }

    // Use $extends for soft-delete filtering (replaces deprecated $use middleware)
    this._client = baseClient.$extends({
      query: {
        user: {
          async findMany({ args, query }) {
            if (!args.where) args.where = {};
            if (args.where.deletedAt === undefined) {
              args.where.deletedAt = null;
            }
            return query(args);
          },
          async findFirst({ args, query }) {
            if (!args.where) args.where = {};
            if (args.where.deletedAt === undefined) {
              args.where.deletedAt = null;
            }
            return query(args);
          },
          async count({ args, query }) {
            if (!args.where) args.where = {};
            if (args.where.deletedAt === undefined) {
              args.where.deletedAt = null;
            }
            return query(args);
          },
        },
      },
    }) as unknown as PrismaClient;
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

export const prisma = PrismaService.getInstance().client;
