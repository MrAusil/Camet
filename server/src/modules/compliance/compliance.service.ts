import { PrismaService } from '../../common/database/index.js';
import { queueManager, QUEUE_NAMES } from '../../common/jobs/index.js';
import { logger } from '../../common/logging/index.js';
import type { ComplianceRequestType, ComplianceRequestStatus } from '@prisma/client';

export class ComplianceService {
  private db = PrismaService.getInstance().client;

  // ─── GDPR / Data Requests ──────────────────────────────────────────────────

  async submitRequest(
    userId: number,
    requestType: ComplianceRequestType,
    notes?: string,
    ipAddress?: string,
  ): Promise<{ id: number; uuid: string; status: ComplianceRequestStatus }> {
    const existing = await this.db.complianceRequest.findFirst({
      where: {
        userId,
        requestType,
        status: { in: ['received', 'processing'] as const },
      },
    });

    if (existing) {
      throw new Error('A pending request of this type already exists');
    }

    const request = await this.db.complianceRequest.create({
      data: {
        userId,
        requestType,
        reason: notes,
        metadata: (ipAddress ? { ipAddress } : {}) as never,
      },
      select: { id: true, uuid: true, status: true },
    });

    // Queue for async processing
    await queueManager.addJob(
      QUEUE_NAMES.COMPLIANCE,
      'compliance.process',
      { complianceRequestId: request.id, userId, requestType },
      { delay: 1000 },
    );

    logger.info(`Compliance request submitted: userId=${userId} type=${requestType} id=${request.id}`);
    return request;
  }

  async getRequestStatus(requestId: number, userId: number): Promise<unknown> {
    return this.db.complianceRequest.findFirst({
      where: { id: requestId, userId },
      select: {
        id: true,
        uuid: true,
        requestType: true,
        status: true,
        reason: true,
        processedAt: true,
        completedAt: true,
        createdAt: true,
        exportFileUrl: true,
      },
    });
  }

  async getUserRequests(userId: number): Promise<unknown[]> {
    return this.db.complianceRequest.findMany({
      where: { userId },
      select: {
        id: true,
        uuid: true,
        requestType: true,
        status: true,
        createdAt: true,
        processedAt: true,
        completedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async processRequest(
    requestId: number,
    processorId: number,
    action: 'approve' | 'reject',
    exportFileUrl?: string,
  ): Promise<void> {
    const newStatus: ComplianceRequestStatus = action === 'approve' ? 'completed' : 'rejected';

    await this.db.complianceRequest.update({
      where: { id: requestId },
      data: {
        status: newStatus,
        processedBy: processorId,
        processedAt: new Date(),
        completedAt: action === 'approve' ? new Date() : undefined,
        exportFileUrl,
        rejectionNote: action === 'reject' ? 'Request rejected by administrator' : undefined,
      },
    });

    logger.info(`Compliance request ${action}d: id=${requestId}`);
  }

  async listRequests(filters: {
    status?: ComplianceRequestStatus;
    requestType?: ComplianceRequestType;
    page?: number;
    limit?: number;
  }): Promise<{ items: unknown[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.requestType ? { requestType: filters.requestType } : {}),
    };

    const [items, total] = await Promise.all([
      this.db.complianceRequest.findMany({
        where,
        include: {
          user: { select: { id: true, email: true } },
          processor: { select: { id: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.complianceRequest.count({ where }),
    ]);

    return { items, total };
  }

  // ─── Consent Management ───────────────────────────────────────────────────

  async recordConsent(
    userId: number,
    consentType: string,
    isGranted: boolean,
    version: string = '1.0',
    ipAddress?: string,
    _userAgent?: string,
  ): Promise<void> {
    await this.db.consentRecord.deleteMany({ where: { userId, consentType } });
    await this.db.consentRecord.create({
      data: { userId, consentType, granted: isGranted, version, ipAddress },
    });

    logger.info(`Consent recorded: userId=${userId} type=${consentType} granted=${isGranted}`);
  }

  async getUserConsents(userId: number): Promise<unknown[]> {
    return this.db.consentRecord.findMany({
      where: { userId },
      orderBy: { consentType: 'asc' },
    });
  }

  async revokeAllConsent(userId: number): Promise<void> {
    await this.db.consentRecord.updateMany({
      where: { userId },
      data: { granted: false },
    });
    logger.warn(`All consents revoked for userId=${userId}`);
  }

  // ─── Legal Holds ──────────────────────────────────────────────────────────

  async createLegalHold(
    userId: number,
    issuedBy: number,
    reason: string,
    caseReference?: string,
    expiresAt?: Date,
  ): Promise<{ id: number }> {
    const hold = await this.db.legalHold.create({
      data: { userId, issuedBy, reason, metadata: (caseReference ? { caseReference, expiresAt } : {}) as never },
      select: { id: true },
    });

    logger.warn(`Legal hold created: userId=${userId} holdId=${hold.id}`);
    return hold;
  }

  async releaseLegalHold(holdId: number, releasedBy: number, notes?: string): Promise<void> {
    await this.db.legalHold.update({
      where: { id: holdId },
      data: { releasedBy, releasedAt: new Date(), metadata: (notes ? { releaseNotes: notes } : {}) as never },
    });
    logger.info(`Legal hold released: holdId=${holdId}`);
  }

  async getUserLegalHolds(userId: number): Promise<unknown[]> {
    return this.db.legalHold.findMany({
      where: { userId, releasedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }
}
