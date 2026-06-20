import winston from 'winston';
import path from 'node:path';
import { env } from '../config/index.js';

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

// Custom format for development console output
const devFormat = printf(({ level, message, timestamp: ts, ...meta }) => {
  const metaStr = Object.keys(meta).length ? `\n  ${JSON.stringify(meta, null, 2)}` : '';
  return `[${ts as string}] ${level}: ${message as string}${metaStr}`;
});

// Create log directory path
const logDir = path.resolve(env.LOG_DIR);

// Transports
const transports: winston.transport[] = [
  // Console transport (always active)
  new winston.transports.Console({
    format:
      env.NODE_ENV === 'development'
        ? combine(colorize({ all: true }), timestamp({ format: 'HH:mm:ss' }), devFormat)
        : combine(timestamp(), json()),
  }),
];

// File transports (production & staging)
if (env.NODE_ENV !== 'development') {
  transports.push(
    // All logs
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      format: combine(timestamp(), json()),
    }),
    // Error logs only
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
      format: combine(timestamp(), json()),
    }),
  );
}

export const logger = winston.createLogger({
  level: env.LOG_LEVEL,
  levels: {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
  },
  format: combine(errors({ stack: true }), timestamp(), json()),
  defaultMeta: { service: env.APP_NAME },
  transports,
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join(logDir, 'exceptions.log'),
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join(logDir, 'rejections.log'),
    }),
  ],
});
