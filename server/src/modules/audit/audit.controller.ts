import type { Request, Response } from 'express';
import { getAuditService } from './audit.service.js';
import type { AuditAction } from '@prisma/client';

const service = getAuditService();

/**
 * @swagger
 * tags:
 *   name: Audit
 *   description: Enterprise-wide immutable audit trail (admin only)
 */

/**
 * @swagger
 * /audit/logs:
 *   get:
 *     summary: Query audit logs
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: actorId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: entityType
 *         schema:
 *           type: string
 *       - in: query
 *         name: entityId
 *         schema:
 *           type: string
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Audit log entries
 */
export async function queryLogs(req: Request, res: Response): Promise<void> {
  const {
    actorId,
    entityType,
    entityId,
    action,
    startDate,
    endDate,
    page,
    limit,
  } = req.query as {
    actorId?: string;
    entityType?: string;
    entityId?: string;
    action?: string;
    startDate?: string;
    endDate?: string;
    page?: string;
    limit?: string;
  };

  const result = await service.query({
    actorId: actorId ? parseInt(actorId) : undefined,
    entityType,
    entityId,
    action: action as AuditAction | undefined,
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 50,
  });

  res.json({ success: true, ...result });
}

/**
 * @swagger
 * /audit/logs/entity/{entityType}/{entityId}:
 *   get:
 *     summary: Get audit history for a specific entity
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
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
 *           type: string
 *     responses:
 *       200:
 *         description: Entity audit history
 */
export async function getEntityHistory(req: Request, res: Response): Promise<void> {
  const { entityType, entityId } = req.params;
  const items = await service.getByEntity(entityType, entityId);
  res.json({ success: true, data: items, count: items.length });
}

/**
 * @swagger
 * /audit/stats:
 *   get:
 *     summary: Get audit log statistics
 *     tags: [Audit]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Audit statistics
 */
export async function getAuditStats(_req: Request, res: Response): Promise<void> {
  const stats = await service.getStats();
  res.json({ success: true, data: stats });
}
