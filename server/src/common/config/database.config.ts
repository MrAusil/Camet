import { env } from './env.config.js';

export const databaseConfig = {
  url: env.DATABASE_URL,
  logging: env.NODE_ENV === 'development',
} as const;
