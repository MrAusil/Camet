import { env } from './env.config.js';

const allowedOrigins: Record<string, string[]> = {
  development: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:4000'],
  staging: [env.FRONTEND_URL],
  production: [env.FRONTEND_URL],
};

export const corsConfig = {
  origin: allowedOrigins[env.NODE_ENV] ?? [env.FRONTEND_URL],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] as string[],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'] as string[],
  exposedHeaders: ['X-Request-ID', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'] as string[],
  maxAge: 86400,
};
