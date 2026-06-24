import type { Request, Response, NextFunction } from 'express';
import { MessageService } from './message.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new MessageService();

export async function sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.send(Number(req.params.conversationId), req.user.id, req.body as {
      content: string; messageType?: string; replyToId?: number; threadId?: number;
      metadata?: Record<string, unknown>; attachmentIds?: number[];
    });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.list(Number(req.params.conversationId), req.user.id, Number(q.page) || 1, Number(q.limit) || 50);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function editMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.edit(Number(req.params.id), req.user.id, (req.body as { content: string }).content);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.delete(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function reactToMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.react(Number(req.params.id), req.user.id, (req.body as { emoji: string }).emoji);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function pinMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.pin(Number(req.params.conversationId), Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getPins(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getPins(Number(req.params.conversationId), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.markRead(Number(req.params.conversationId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function getUnreadCounts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getUnreadCounts(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function forwardMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.forward(Number(req.params.id), req.user.id, (req.body as { conversationId: number }).conversationId);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}
