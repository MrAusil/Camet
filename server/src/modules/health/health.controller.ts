import type { Request, Response, NextFunction } from 'express';
import { HealthService } from './health.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { StatusCodes } from 'http-status-codes';

const healthService = new HealthService();

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     tags: [Health]
 *     summary: Basic health check
 *     responses:
 *       200:
 *         description: Service is running
 */
export async function health(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await healthService.getHealth();
    ApiResponse.success(res, result);
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/health/ready:
 *   get:
 *     tags: [Health]
 *     summary: Readiness check (all dependencies)
 *     responses:
 *       200:
 *         description: All dependencies healthy
 *       503:
 *         description: One or more dependencies unhealthy
 */
export async function readiness(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await healthService.getReadiness();
    const statusCode = result.status === 'unhealthy'
      ? StatusCodes.SERVICE_UNAVAILABLE
      : StatusCodes.OK;
    ApiResponse.success(res, result);
    // Override status if unhealthy
    if (statusCode !== StatusCodes.OK) {
      res.status(statusCode);
    }
  } catch (error) {
    next(error);
  }
}

/**
 * @swagger
 * /api/v1/health/live:
 *   get:
 *     tags: [Health]
 *     summary: Liveness check (process alive)
 *     responses:
 *       200:
 *         description: Process is alive
 */
export async function liveness(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await healthService.getLiveness();
    ApiResponse.success(res, result);
  } catch (error) {
    next(error);
  }
}
