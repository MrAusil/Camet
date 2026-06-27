import type { Request, Response, NextFunction } from 'express';
import { MessageSearchService } from './message-search.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError, BadRequestError } from '../../common/errors/index.js';

const svc = new MessageSearchService();

export async function searchMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    if (!q.q || q.q.trim().length < 2) throw new BadRequestError('Search query must be at least 2 characters');
    const { data, meta } = await svc.searchMessages(req.user.id, q.q.trim(), {
      conversationId: q.conversationId ? Number(q.conversationId) : undefined,
      senderId: q.senderId ? Number(q.senderId) : undefined,
      dateFrom: q.dateFrom, dateTo: q.dateTo,
      messageType: q.messageType,
      page: Number(q.page) || 1, limit: Number(q.limit) || 20,
    });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function searchConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    if (!q.q || q.q.trim().length < 2) throw new BadRequestError('Search query must be at least 2 characters');
    const { data, meta } = await svc.searchConversations(req.user.id, q.q.trim(), Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function searchAttachments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    if (!q.q || q.q.trim().length < 2) throw new BadRequestError('Search query must be at least 2 characters');
    const { data, meta } = await svc.searchAttachments(req.user.id, q.q.trim(), Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}
