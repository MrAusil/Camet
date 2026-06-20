import { env } from './env.config.js';

export const authConfig = {
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessExpiry: env.JWT_ACCESS_EXPIRY,
    refreshExpiry: env.JWT_REFRESH_EXPIRY,
  },
  cookie: {
    secret: env.COOKIE_SECRET,
    domain: env.COOKIE_DOMAIN,
    secure: env.COOKIE_SECURE,
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  password: {
    saltRounds: 12,
    minLength: 8,
    maxLength: 128,
  },
  lockout: {
    maxAttempts: 5,
    lockDurationMs: 15 * 60 * 1000, // 15 minutes
  },
} as const;
