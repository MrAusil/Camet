import type { Request, Response } from 'express';
import { RecommendationsService } from './recommendations.service.js';

const service = new RecommendationsService();

/**
 * @swagger
 * tags:
 *   name: Recommendations
 *   description: AI-powered recommendations engine
 */

/**
 * @swagger
 * /recommendations/services:
 *   get:
 *     summary: Get recommended services for the authenticated user
 *     tags: [Recommendations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Recommended services
 */
export async function recommendServices(req: Request, res: Response): Promise<void> {
  const limit = parseInt((req.query['limit'] as string | undefined) ?? '20');
  const data = await service.recommendServices(req.user!.id, limit);
  res.json({ success: true, data, count: data.length });
}

/**
 * @swagger
 * /recommendations/freelancers:
 *   get:
 *     summary: Get recommended freelancers
 *     tags: [Recommendations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Recommended freelancers
 */
export async function recommendFreelancers(req: Request, res: Response): Promise<void> {
  const limit = parseInt((req.query['limit'] as string | undefined) ?? '20');
  const data = await service.recommendFreelancers(req.user!.id, limit);
  res.json({ success: true, data, count: data.length });
}

/**
 * @swagger
 * /recommendations/startups:
 *   get:
 *     summary: Get recommended startups
 *     tags: [Recommendations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Recommended startups
 */
export async function recommendStartups(req: Request, res: Response): Promise<void> {
  const limit = parseInt((req.query['limit'] as string | undefined) ?? '10');
  const data = await service.recommendStartups(req.user!.id, limit);
  res.json({ success: true, data, count: data.length });
}

/**
 * @swagger
 * /recommendations/collaborators:
 *   get:
 *     summary: Get recommended collaborators
 *     tags: [Recommendations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Recommended collaborators
 */
export async function recommendCollaborators(req: Request, res: Response): Promise<void> {
  const limit = parseInt((req.query['limit'] as string | undefined) ?? '10');
  const data = await service.recommendCollaborators(req.user!.id, limit);
  res.json({ success: true, data, count: data.length });
}
