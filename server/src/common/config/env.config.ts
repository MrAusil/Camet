import { z } from 'zod';

const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default('/api/v1'),
  APP_NAME: z.string().default('CAMET'),
  APP_URL: z.string().url().default('http://localhost:4000'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),

  // Database
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional().default(''),
  REDIS_DB: z.coerce.number().int().min(0).default(0),

  // JWT
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),

  // Cookies
  COOKIE_SECRET: z.string().min(32, 'COOKIE_SECRET must be at least 32 characters'),
  COOKIE_DOMAIN: z.string().default('localhost'),
  COOKIE_SECURE: z
    .string()
    .transform((val) => val === 'true')
    .default('false'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(10),

  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
  LOG_DIR: z.string().default('logs'),

  // Storage
  STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
  STORAGE_LOCAL_PATH: z.string().default('./uploads'),

  // S3
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),

  // Phase 5 — Queue System
  BULLMQ_CONCURRENCY: z.coerce.number().int().positive().default(5),
  QUEUE_REDIS_DB: z.coerce.number().int().min(0).default(1),
  QUEUE_DEFAULT_ATTEMPTS: z.coerce.number().int().positive().default(3),

  // Phase 5 — Monitoring
  METRICS_ENABLED: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),
  METRICS_COLLECT_INTERVAL_MS: z.coerce.number().int().positive().default(10000),

  // Phase 5 — Audit
  AUDIT_LOG_ENABLED: z
    .string()
    .transform((val) => val === 'true')
    .default('true'),

  // Phase 5 — Feature Flags
  FEATURE_FLAGS_CACHE_TTL: z.coerce.number().int().positive().default(60),

  // Phase 5 — Analytics Warehouse
  WAREHOUSE_BATCH_SIZE: z.coerce.number().int().positive().default(100),
  WAREHOUSE_FLUSH_INTERVAL_MS: z.coerce.number().int().positive().default(5000),

  // Phase 5 — Admin
  ADMIN_JWT_SECRET: z.string().min(32).default('admin-super-secret-must-be-changed-in-production'),
  ADMIN_JWT_EXPIRY: z.string().default('4h'),

  // Phase 5 — Data Export
  EXPORT_STORAGE_PATH: z.string().default('./exports'),
});

export type EnvConfig = z.infer<typeof envSchema>;

function validateEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const formatted = result.error.format();
    const errors = Object.entries(formatted)
      .filter(([key]) => key !== '_errors')
      .map(([key, value]) => {
        const errorMessages =
          value && typeof value === 'object' && '_errors' in value
            ? (value._errors as string[])
            : [];
        return `  ${key}: ${errorMessages.join(', ')}`;
      })
      .join('\n');

    // eslint-disable-next-line no-console
    console.error(`\n❌ Environment validation failed:\n${errors}\n`);
    process.exit(1);
  }

  return Object.freeze(result.data);
}

export const env: EnvConfig = validateEnv();
