import type { Request, Response, NextFunction } from 'express';
import { MentionService } from './mention.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new MentionService();

export async function listMyMentions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const q = req.query as Record<string, string | undefined>;
    const read = q.read === 'true' ? true : q.read === 'false' ? false : undefined;
    const { data, meta } = await svc.listForUser(req.user.id, Number(q.page) || 1, Number(q.limit) || 20, read);
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function markMentionsRead(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const body = req.body as { mentionIds?: number[] };
    const data = await svc.markRead(req.user.id, body.mentionIds);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
