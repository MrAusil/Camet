import type { Request, Response, NextFunction } from 'express';
import { ConversationService, ParticipantService } from './conversation.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const convSvc = new ConversationService();
const partSvc = new ParticipantService();

export async function createDirect(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.createDirect(req.user.id, (req.body as { userId: number }).userId);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function createGroup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.createGroup(req.user.id, req.body as { title: string; description?: string; participantIds: number[] });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function createContext(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.createContext(req.user.id, req.body as { type: 'order' | 'project' | 'startup'; contextId: number; title?: string; participantIds: number[] });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await convSvc.listForUser(req.user.id, Number(q.page) || 1, Number(q.limit) || 20);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.findById(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function toggleArchive(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.toggleArchive(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function toggleMute(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.toggleMute(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function togglePin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await convSvc.togglePin(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function addParticipant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await partSvc.add(Number(req.params.id), req.user.id, (req.body as { userId: number }).userId);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function removeParticipant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await partSvc.remove(Number(req.params.id), req.user.id, Number(req.params.userId));
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

export async function updateRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await partSvc.updateRole(Number(req.params.id), req.user.id, Number(req.params.userId), (req.body as { role: string }).role);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
