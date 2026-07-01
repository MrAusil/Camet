import type { Request, Response } from 'express';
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
 * /analytics/snapshots:
 *   get:
 *     summary: Get historical platform snapshots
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
  const days = parseInt((req.query.days as string) ?? '30');
  const data = await service.getSnapshots(days);
  res.json({ success: true, data });
}

/**
 * @swagger
 * /analytics/snapshots/latest:
 *   get:
 *     summary: Get the latest platform snapshot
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
 * /analytics/snapshots/generate:
 *   post:
 *     summary: Manually trigger daily snapshot generation
 *     tags: [AnalyticsWarehouse]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Snapshot generated
 */
export async function generateSnapshot(req: Request, res: Response): Promise<void> {
  const date = req.body?.date ? new Date(req.body.date as string) : new Date();
  await service.generateDailySnapshot(date);
  res.json({ success: true, message: 'Snapshot generated' });
}

/**
 * @swagger
 * /analytics/events/{eventType}/stats:
 *   get:
 *     summary: Get event statistics for a specific event type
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
 *         description: Event statistics
 */
export async function getEventStats(req: Request, res: Response): Promise<void> {
  const { eventType } = req.params;
  const days = parseInt((req.query.days as string) ?? '7');
  const data = await service.getEventStats(eventType, days);
  res.json({ success: true, data });
}
