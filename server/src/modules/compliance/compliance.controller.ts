import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ComplianceService } from './compliance.service.js';
import type { ComplianceRequestType, ComplianceRequestStatus } from '@prisma/client';

const service = new ComplianceService();

/**
 * @swagger
 * tags:
 *   name: Compliance
 *   description: GDPR data requests, consent management, and legal holds
 */

export async function submitRequest(req: Request, res: Response): Promise<void> {
  const { requestType, notes } = req.body as { requestType: ComplianceRequestType; notes?: string };
  const data = await service.submitRequest(req.user!.id, requestType, notes, req.ip ?? undefined);
  res.status(StatusCodes.CREATED).json({ success: true, data });
}

export async function getMyRequests(req: Request, res: Response): Promise<void> {
  const data = await service.getUserRequests(req.user!.id);
  res.json({ success: true, data });
}

export async function getRequestStatus(req: Request, res: Response): Promise<void> {
  const data = await service.getRequestStatus(parseInt(req.params['id'] ?? ''), req.user!.id);
  res.json({ success: true, data });
}

export async function listAllRequests(req: Request, res: Response): Promise<void> {
  const status = req.query['status'] as string | undefined;
  const requestType = req.query['requestType'] as string | undefined;
  const page = req.query['page'] as string | undefined;
  const limit = req.query['limit'] as string | undefined;

  const data = await service.listRequests({
    status: status as ComplianceRequestStatus | undefined,
    requestType: requestType as ComplianceRequestType | undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });
  res.json({ success: true, ...data });
}

export async function processRequest(req: Request, res: Response): Promise<void> {
  const requestId = parseInt(req.params['id'] ?? '');
  const { action, exportFileUrl } = req.body as { action: 'approve' | 'reject'; exportFileUrl?: string };
  await service.processRequest(requestId, req.user!.id, action, exportFileUrl);
  res.json({ success: true, message: `Request ${action}d` });
}

export async function recordConsent(req: Request, res: Response): Promise<void> {
  const { consentType, isGranted, version } = req.body as {
    consentType: string;
    isGranted: boolean;
    version?: string;
  };
  await service.recordConsent(req.user!.id, consentType, isGranted, version, req.ip ?? undefined);
  res.json({ success: true, message: 'Consent recorded' });
}

export async function getMyConsents(req: Request, res: Response): Promise<void> {
  const data = await service.getUserConsents(req.user!.id);
  res.json({ success: true, data });
}

export async function createLegalHold(req: Request, res: Response): Promise<void> {
  const { userId, reason, caseReference, expiresAt } = req.body as {
    userId: number;
    reason: string;
    caseReference?: string;
    expiresAt?: string;
  };
  const data = await service.createLegalHold(
    userId,
    req.user!.id,
    reason,
    caseReference,
    expiresAt ? new Date(expiresAt) : undefined,
  );
  res.status(StatusCodes.CREATED).json({ success: true, data });
}

export async function releaseLegalHold(req: Request, res: Response): Promise<void> {
  const { notes } = req.body as { notes?: string };
  await service.releaseLegalHold(parseInt(req.params['id'] ?? ''), req.user!.id, notes);
  res.json({ success: true, message: 'Legal hold released' });
}
