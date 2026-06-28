import type { Request, Response, NextFunction } from 'express';
import { DisputeService } from './dispute.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new DisputeService();

/** @swagger
 * /disputes:
 *   post:
 *     tags: [Disputes]
 *     summary: Open a dispute
 *     security: [{ bearerAuth: [] }]
 */
export async function openDispute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.open(req.user.id, req.body as { orderId: number; reason: string; description?: string });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /disputes/{id}:
 *   get:
 *     tags: [Disputes]
 *     summary: Get dispute details
 *     security: [{ bearerAuth: [] }]
 */
export async function getDispute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getById(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /disputes:
 *   get:
 *     tags: [Disputes]
 *     summary: List open disputes
 *     security: [{ bearerAuth: [] }]
 */
export async function listDisputes(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.listOpen(req.query.status as string | undefined);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /disputes/{id}/message:
 *   post:
 *     tags: [Disputes]
 *     summary: Add a message to dispute
 *     security: [{ bearerAuth: [] }]
 */
export async function addMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { content, isAdminNote } = req.body as { content: string; isAdminNote?: boolean };
    const data = await svc.addMessage(Number(req.params.id), req.user.id, content, isAdminNote);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /disputes/{id}/evidence:
 *   post:
 *     tags: [Disputes]
 *     summary: Submit evidence
 *     security: [{ bearerAuth: [] }]
 */
export async function submitEvidence(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { evidence } = req.body as { evidence: unknown[] };
    const data = await svc.submitEvidence(Number(req.params.id), req.user.id, evidence);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

/** @swagger
 * /disputes/{id}/resolve:
 *   post:
 *     tags: [Disputes]
 *     summary: Resolve a dispute (admin/moderator)
 *     security: [{ bearerAuth: [] }]
 */
export async function resolveDispute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { resolution, resolutionNote, refundAmount } = req.body as {
      resolution: string; resolutionNote?: string; refundAmount?: number;
    };
    const data = await svc.transition(Number(req.params.id), req.user.id, 'dispute_resolved', {
      resolution, resolutionNote, refundAmount,
    });
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function escalateDispute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'escalated');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
