import type { Request, Response, NextFunction } from 'express';
import { SkillService } from './skill.service.js';
import { ApiResponse } from '../../common/utils/index.js';

const svc = new SkillService();

export async function searchSkills(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.search({
      search: q.search, category: q.category,
      page: Number(q.page) || 1, limit: Number(q.limit) || 50,
    });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function autocomplete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const prefix = (req.query.q as string) ?? '';
    const data = await svc.autocomplete(prefix);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.create(req.body as { name: string; slug: string; category?: string });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updateSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.update(Number(req.params.id), req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteSkill(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await svc.remove(Number(req.params.id));
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}
