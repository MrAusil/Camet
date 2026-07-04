import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ModerationCaseService } from './moderation-case.service.js';
import type { ModerationCaseStatus, ModerationPriority, ModerationEvidenceType } from '@prisma/client';

const service = new ModerationCaseService();

/**
 * @swagger
 * tags:
 *   name: ModerationCases
 *   description: Moderation case management platform
 */

/**
 * @swagger
 * /moderation/cases:
 *   get:
 *     summary: List moderation cases
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [open, in_review, escalated, resolved, dismissed]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, normal, high, critical, emergency]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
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
 *         description: Cases list
 */
export async function listCases(req: Request, res: Response): Promise<void> {
  const { status, priority, category, search, page, limit, assignedTo, targetType } =
    req.query as Record<string, string>;

  const result = await service.listCases({
    status: status as ModerationCaseStatus | undefined,
    priority: priority as ModerationPriority | undefined,
    category,
    search,
    targetType,
    assignedTo: assignedTo ? parseInt(assignedTo) : undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });

  res.json({ success: true, ...result });
}

/**
 * @swagger
 * /moderation/cases/{id}:
 *   get:
 *     summary: Get moderation case detail
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Case details with evidence and history
 */
export async function getCase(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const data = await service.getCase(caseId);
  res.json({ success: true, data });
}

/**
 * @swagger
 * /moderation/cases:
 *   post:
 *     summary: Create a new moderation case
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [targetType, targetId, category, title]
 *             properties:
 *               targetType:
 *                 type: string
 *               targetId:
 *                 type: integer
 *               category:
 *                 type: string
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, normal, high, critical, emergency]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               reportId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Case created
 */
export async function createCase(req: Request, res: Response): Promise<void> {
  const data = await service.createCase({
    ...req.body,
    reportedBy: req.user!.id,
  });
  res.status(StatusCodes.CREATED).json({ success: true, data });
}

/**
 * @swagger
 * /moderation/cases/{id}/assign:
 *   post:
 *     summary: Assign a case to a moderator
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [assignedTo]
 *             properties:
 *               assignedTo:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Case assigned
 */
export async function assignCase(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const { assignedTo } = req.body as { assignedTo: number };
  await service.assignCase(caseId, assignedTo, req.user?.id);
  res.json({ success: true, message: 'Case assigned' });
}

/**
 * @swagger
 * /moderation/cases/{id}/escalate:
 *   post:
 *     summary: Escalate a moderation case
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason:
 *                 type: string
 *               escalatedTo:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Case escalated
 */
export async function escalateCase(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const { reason, escalatedTo } = req.body as { reason: string; escalatedTo?: number };
  await service.escalateCase(caseId, reason, req.user!.id, escalatedTo);
  res.json({ success: true, message: 'Case escalated' });
}

/**
 * @swagger
 * /moderation/cases/{id}/resolve:
 *   post:
 *     summary: Resolve a moderation case
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [resolution, resolutionCode]
 *             properties:
 *               resolution:
 *                 type: string
 *               resolutionCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Case resolved
 */
export async function resolveCase(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const { resolution, resolutionCode } = req.body as { resolution: string; resolutionCode: string };
  await service.resolveCase(caseId, resolution, resolutionCode, req.user?.id);
  res.json({ success: true, message: 'Case resolved' });
}

/**
 * @swagger
 * /moderation/cases/{id}/dismiss:
 *   post:
 *     summary: Dismiss a moderation case
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Case dismissed
 */
export async function dismissCase(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const { reason } = req.body as { reason: string };
  await service.dismissCase(caseId, reason, req.user?.id);
  res.json({ success: true, message: 'Case dismissed' });
}

/**
 * @swagger
 * /moderation/cases/{id}/note:
 *   post:
 *     summary: Add a moderator note to a case
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content:
 *                 type: string
 *               isInternal:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Note added
 */
export async function addNote(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const { content, isInternal = true } = req.body as { content: string; isInternal?: boolean };
  await service.addNote(caseId, req.user!.id, content, isInternal);
  res.status(StatusCodes.CREATED).json({ success: true, message: 'Note added' });
}

/**
 * @swagger
 * /moderation/cases/{id}/evidence:
 *   post:
 *     summary: Add evidence to a case
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [evidenceType, content]
 *             properties:
 *               evidenceType:
 *                 type: string
 *                 enum: [screenshot, recording, document, link, text]
 *               content:
 *                 type: string
 *               fileUrl:
 *                 type: string
 *               fileName:
 *                 type: string
 *     responses:
 *       201:
 *         description: Evidence added
 */
export async function addEvidence(req: Request, res: Response): Promise<void> {
  const caseId = parseInt(String(req.params['id'] ?? '0'));
  const { evidenceType, content, fileUrl, fileName } = req.body as {
    evidenceType: ModerationEvidenceType;
    content: string;
    fileUrl?: string;
    fileName?: string;
  };
  await service.addEvidence(caseId, req.user!.id, evidenceType, content, fileUrl, fileName);
  res.status(StatusCodes.CREATED).json({ success: true, message: 'Evidence added' });
}

/**
 * @swagger
 * /moderation/queue:
 *   get:
 *     summary: Get moderation priority queue
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: assignedTo
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Queue items ordered by priority
 */
export async function getQueue(req: Request, res: Response): Promise<void> {
  const { assignedTo, limit } = req.query as Record<string, string>;
  const items = await service.getQueue(
    assignedTo ? parseInt(assignedTo) : undefined,
    limit ? parseInt(limit) : 50,
  );
  res.json({ success: true, data: items, count: items.length });
}

/**
 * @swagger
 * /moderation/stats:
 *   get:
 *     summary: Get moderation statistics
 *     tags: [ModerationCases]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Moderation statistics
 */
export async function getModerationStats(_req: Request, res: Response): Promise<void> {
  const stats = await service.getStats();
  res.json({ success: true, data: stats });
}
