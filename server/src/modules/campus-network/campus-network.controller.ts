import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CampusNetworkService } from './campus-network.service.js';

const service = new CampusNetworkService();

/**
 * @swagger
 * tags:
 *   name: CampusNetwork
 *   description: Multi-campus relationship graph and analytics
 */

export async function getNetwork(_req: Request, res: Response): Promise<void> {
  const data = await service.getNetwork();
  res.json({ success: true, data });
}

export async function getAllCampusStats(_req: Request, res: Response): Promise<void> {
  const data = await service.getAllCampusStats();
  res.json({ success: true, data });
}

export async function getCampusRelationships(req: Request, res: Response): Promise<void> {
  const campusId = parseInt(req.params['campusId'] ?? '0');
  const data = await service.getCampusRelationships(campusId);
  res.json({ success: true, data });
}

export async function createRelationship(req: Request, res: Response): Promise<void> {
  const { campusAId, campusBId, relationshipType, metadata } = req.body as {
    campusAId: number;
    campusBId: number;
    relationshipType: string;
    metadata?: Record<string, unknown>;
  };

  const data = await service.createRelationship(
    campusAId,
    campusBId,
    relationshipType,
    metadata,
    req.user?.id,
  );

  res.status(StatusCodes.CREATED).json({ success: true, data });
}

export async function activateRelationship(req: Request, res: Response): Promise<void> {
  await service.activateRelationship(parseInt(req.params['id'] ?? '0'));
  res.json({ success: true, message: 'Relationship activated' });
}

export async function deactivateRelationship(req: Request, res: Response): Promise<void> {
  await service.deactivateRelationship(parseInt(req.params['id'] ?? '0'));
  res.json({ success: true, message: 'Relationship deactivated' });
}

export async function getCampusAnalytics(req: Request, res: Response): Promise<void> {
  const campusId = parseInt(req.params['campusId'] ?? '0');
  const period = req.query['period'] as 'day' | 'week' | 'month' | undefined;
  const data = await service.getCampusAnalytics(campusId, period ?? 'week');
  res.json({ success: true, data });
}

export async function generateSnapshot(req: Request, res: Response): Promise<void> {
  const campusId = parseInt(req.params['campusId'] ?? '0');
  await service.generateCampusSnapshot(campusId);
  res.json({ success: true, message: 'Snapshot generated' });
}
