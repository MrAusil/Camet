import type { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { AppError } from './base.error.js';
import { ValidationError } from './api.errors.js';
import { logger } from '../logging/logger.js';
import { env } from '../config/index.js';

interface ErrorResponse {
  success: false;
  data: null;
  errors: Array<{ field?: string; message: string; code?: string }>;
  timestamp: string;
}

function buildErrorResponse(
  message: string,
  code: string,
  errors?: Array<{ field?: string; message: string }>,
): ErrorResponse {
  return {
    success: false,
    data: null,
    errors: errors ?? [{ message, code }],
    timestamp: new Date().toISOString(),
  };
}

export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Handle known operational errors
  if (err instanceof ValidationError) {
    logger.warn('Validation error', {
      path: req.path,
      method: req.method,
      errors: err.validationErrors,
    });

    res.status(err.statusCode).json(
      buildErrorResponse(err.message, err.code, err.validationErrors),
    );
    return;
  }

  if (err instanceof AppError) {
    if (err.isOperational) {
      logger.warn(`Operational error: ${err.message}`, {
        code: err.code,
        statusCode: err.statusCode,
        path: req.path,
        method: req.method,
      });
    } else {
      logger.error(`Non-operational error: ${err.message}`, {
        code: err.code,
        statusCode: err.statusCode,
        path: req.path,
        method: req.method,
        stack: err.stack,
      });
    }

    res.status(err.statusCode).json(
      buildErrorResponse(
        err.isOperational || env.NODE_ENV === 'development'
          ? err.message
          : 'An unexpected error occurred',
        err.code,
      ),
    );
    return;
  }

  // Handle Prisma errors
  if (err.constructor.name === 'PrismaClientKnownRequestError') {
    const prismaError = err as Error & { code: string; meta?: Record<string, unknown> };
    logger.error('Prisma error', {
      code: prismaError.code,
      meta: prismaError.meta,
      path: req.path,
    });

    switch (prismaError.code) {
      case 'P2002':
        res.status(StatusCodes.CONFLICT).json(
          buildErrorResponse('A record with this value already exists', 'UNIQUE_CONSTRAINT'),
        );
        return;
      case 'P2025':
        res.status(StatusCodes.NOT_FOUND).json(
          buildErrorResponse('Record not found', 'NOT_FOUND'),
        );
        return;
      default:
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(
          buildErrorResponse('Database operation failed', 'DATABASE_ERROR'),
        );
        return;
    }
  }

  // Handle JSON parse errors
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(StatusCodes.BAD_REQUEST).json(
      buildErrorResponse('Invalid JSON in request body', 'INVALID_JSON'),
    );
    return;
  }

  // Unknown errors
  logger.error('Unhandled error', {
    name: err.name,
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(
    buildErrorResponse(
      env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
      'INTERNAL_ERROR',
    ),
  );
}
