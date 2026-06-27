import type { Request, Response, NextFunction } from 'express';
import { CrmService } from './crm.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new CrmService();

export async function createContact(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.createContact(req.user.id, req.body as {
      name: string; email?: string; contactUserId?: number;
      stage?: string; tags?: string[]; potentialRevenue?: number;
      nextFollowUpAt?: string; metadata?: Record<string, unknown>;
    });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updateContact(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.updateContact(Number(req.params.id), req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function listContacts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.listContacts(req.user.id, Number(q.page) || 1, Number(q.limit) || 20, q.stage, q.tag);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getContact(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getContact(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteContact(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await svc.deleteContact(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function addNote(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const body = req.body as { content: string; noteType?: string };
    const data = await svc.addNote(Number(req.params.id), req.user.id, req.user.id, body.content, body.noteType);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getFollowUps(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getFollowUps(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getPipeline(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getPipelineSummary(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
