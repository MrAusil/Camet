import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { getWarehouseService } from './warehouse.service.js';

const service = getWarehouseService();

/**
 * @swagger
 * tags:
 *   name: AnalyticsWarehouse
 *   description: Data warehouse snapshots and event analytics
 */

/**
 * @swagger
 * /analytics/warehouse/snapshots:
 *   get:
 *     summary: Get platform daily snapshots
 *     tags: [AnalyticsWarehouse]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *     responses:
 *       200:
 *         description: Snapshot timeseries
 */
export async function getSnapshots(req: Request, res: Response): Promise<void> {
  const days = parseInt((req.query['days'] as string | undefined) ?? '30');
  const data = await service.getSnapshots(days);
  res.json({ success: true, data });
}

/**
 * @swagger
 * /analytics/warehouse/snapshots/latest:
 *   get:
 *     summary: Get latest system snapshot
 *     tags: [AnalyticsWarehouse]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Latest snapshot
 */
export async function getLatestSnapshot(_req: Request, res: Response): Promise<void> {
  const data = await service.getLatestSnapshot();
  res.json({ success: true, data });
}

/**
 * @swagger
 * /analytics/warehouse/events/{eventType}:
 *   get:
 *     summary: Get event statistics by type
 *     tags: [AnalyticsWarehouse]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventType
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 *     responses:
 *       200:
 *         description: Event stats
 */
export async function getEventStats(req: Request, res: Response): Promise<void> {
  const eventType = req.params['eventType'] ?? '';
  const days = parseInt((req.query['days'] as string | undefined) ?? '7');
  const data = await service.getEventStats(eventType, days);
  res.json({ success: true, data });
}

/**
 * @swagger
 * /analytics/warehouse/snapshot/trigger:
 *   post:
 *     summary: Manually trigger a daily snapshot generation
 *     tags: [AnalyticsWarehouse]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Snapshot generated
 */
export async function triggerSnapshot(_req: Request, res: Response): Promise<void> {
  await service.generateDailySnapshot();
  res.json({ success: true, message: 'Daily snapshot generated' });
}

/**
 * @swagger
 * /analytics/warehouse/track:
 *   post:
 *     summary: Track a warehouse event
 *     tags: [AnalyticsWarehouse]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       202:
 *         description: Event queued
 */
export async function trackEvent(req: Request, res: Response): Promise<void> {
  const { eventType, entityType, entityId, properties, sessionId } = req.body as {
    eventType: string;
    entityType?: string;
    entityId?: number;
    properties?: Record<string, unknown>;
    sessionId?: string;
  };

  service.track({
    eventType,
    userId: req.user?.id,
    entityType,
    entityId,
    properties,
    sessionId,
    ipAddress: req.ip ?? undefined,
  });

  res.status(StatusCodes.ACCEPTED).json({ success: true, message: 'Event tracked' });
}
