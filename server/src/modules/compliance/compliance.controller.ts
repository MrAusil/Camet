import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ComplianceService } from './compliance.service.js';
import type { ComplianceRequestType, ComplianceRequestStatus, ConsentType } from '@prisma/client';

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
  const data = await service.getRequestStatus(parseInt(req.params.id), req.user!.id);
  res.json({ success: true, data });
}

export async function listAllRequests(req: Request, res: Response): Promise<void> {
  const { status, requestType, page, limit } = req.query as Record<string, string>;
  const data = await service.listRequests({
    status: status as ComplianceRequestStatus | undefined,
    requestType: requestType as ComplianceRequestType | undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });
  res.json({ success: true, ...data });
}

export async function processRequest(req: Request, res: Response): Promise<void> {
  const requestId = parseInt(req.params.id);
  const { action, exportUrl } = req.body as { action: 'approve' | 'reject'; exportUrl?: string };
  await service.processRequest(requestId, req.user!.id, action, exportUrl);
  res.json({ success: true, message: `Request ${action}d` });
}

export async function recordConsent(req: Request, res: Response): Promise<void> {
  const { consentType, isGranted, version } = req.body as {
    consentType: ConsentType;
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
  await service.releaseLegalHold(parseInt(req.params.id), req.user!.id, notes);
  res.json({ success: true, message: 'Legal hold released' });
}
