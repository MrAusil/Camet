import type { Request, Response, NextFunction } from 'express';
import { AttachmentService } from './attachment.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new AttachmentService();

export async function createAttachment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.create(req.user.id, req.body as {
      fileName: string; mimeType: string; size: number; url: string;
      storageProvider?: string; metadata?: Record<string, unknown>;
    });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listByConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.listByConversation(
      Number(req.params.conversationId), req.user.id,
      Number(q.page) || 1, Number(q.limit) || 20, q.type,
    );
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getAttachment(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.findById(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function listMyUploads(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.listByUser(req.user.id, Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}
