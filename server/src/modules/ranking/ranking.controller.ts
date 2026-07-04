import type { Request, Response } from 'express';
import { RankingService } from './ranking.service.js';
import type { RankingEntityType } from '@prisma/client';

const service = new RankingService();

/**
 * @swagger
 * tags:
 *   name: Ranking
 *   description: Search ranking engine with configurable weight formulas
 */

/**
 * @swagger
 * /ranking/top/{entityType}:
 *   get:
 *     summary: Get top-ranked entities
 *     tags: [Ranking]
 *     parameters:
 *       - in: path
 *         name: entityType
 *         required: true
 *         schema:
 *           type: string
 *           enum: [service, freelancer, startup, campus]
 *       - in: query
 *         name: campusId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Top ranked entities
 */
export async function getTopRanked(req: Request, res: Response): Promise<void> {
  const entityType = (req.params['entityType'] ?? '') as RankingEntityType;
  const campusId = req.query['campusId'] as string | undefined;
  const limit = req.query['limit'] as string | undefined;

  const data = await service.getTopRanked(
    entityType,
    campusId ? parseInt(campusId) : undefined,
    limit ? parseInt(limit) : 20,
  );

  res.json({ success: true, data, count: data.length });
}

/**
 * @swagger
 * /ranking/{entityType}/{entityId}:
 *   get:
 *     summary: Get ranking score for a specific entity
 *     tags: [Ranking]
 *     parameters:
 *       - in: path
 *         name: entityType
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: entityId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Entity rank and score breakdown
 */
export async function getEntityRank(req: Request, res: Response): Promise<void> {
  const entityType = (req.params['entityType'] ?? '') as RankingEntityType;
  const entityId = parseInt(String(req.params['entityId'] ?? '0'));
  const data = await service.getEntityRank(entityType, entityId);

  if (!data) {
    res.json({ success: true, data: null, message: 'No ranking data yet' });
    return;
  }

  res.json({ success: true, data });
}

/**
 * @swagger
 * /ranking/recompute/{entityType}:
 *   post:
 *     summary: Trigger a full recompute of rankings (admin)
 *     tags: [Ranking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: entityType
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: campusId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Recompute triggered
 */
export async function triggerRecompute(req: Request, res: Response): Promise<void> {
  const entityType = (req.params['entityType'] ?? '') as RankingEntityType;
  const campusId = req.query['campusId'] ? parseInt(req.query['campusId'] as string) : undefined;

  if (entityType === 'service') {
    const result = await service.recomputeAllServices(campusId);
    res.json({ success: true, data: result });
    return;
  }

  res.json({ success: true, message: `Recompute queued for ${entityType}` });
}

/**
 * @swagger
 * /ranking/configs:
 *   get:
 *     summary: Get ranking weight configurations
 *     tags: [Ranking]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Ranking configurations
 */
export async function getRankingConfigs(_req: Request, res: Response): Promise<void> {
  const data = await service.getRankingConfigs();
  res.json({ success: true, data });
}

/**
 * @swagger
 * /ranking/configs:
 *   post:
 *     summary: Create or update a ranking weight configuration
 *     tags: [Ranking]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [entityType, name, weights]
 *             properties:
 *               entityType:
 *                 type: string
 *               name:
 *                 type: string
 *               weights:
 *                 type: object
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Config updated
 */
export async function upsertRankingConfig(req: Request, res: Response): Promise<void> {
  const { entityType, name, weights, description } = req.body as {
    entityType: RankingEntityType;
    name: string;
    weights: Record<string, number>;
    description?: string;
  };

  await service.upsertRankingConfig(entityType, name, weights, description);
  res.json({ success: true, message: 'Ranking config updated' });
}
