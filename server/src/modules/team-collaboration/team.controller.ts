import type { Request, Response, NextFunction } from 'express';
import { TeamService } from './team.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new TeamService();

export async function createChannel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.createChannel(Number(req.params.projectId), req.user.id, req.body as { name: string; channelType?: string; description?: string });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listChannels(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.listChannels(Number(req.params.projectId), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getChannel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getChannel(Number(req.params.channelId), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function archiveChannel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.archiveChannel(Number(req.params.channelId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.sendMessage(Number(req.params.channelId), req.user.id, req.body as { content: string; metadata?: Record<string, unknown> });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.listMessages(Number(req.params.channelId), req.user.id, Number(q.page) || 1, Number(q.limit) || 50);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function deleteMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.deleteMessage(Number(req.params.messageId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function togglePin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.togglePin(Number(req.params.messageId), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
