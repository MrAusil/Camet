import type { Request, Response, NextFunction } from 'express';
import { SearchService } from './search.service.js';
import { ApiResponse } from '../../common/utils/index.js';

const svc = new SearchService();

export async function unifiedSearch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.unified({ query: q.q ?? '', page: Number(q.page) || 1, limit: Number(q.limit) || 20, type: q.type });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function searchServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.searchServices({
      query: q.q, page: Number(q.page) || 1, limit: Number(q.limit) || 20,
      categoryId: q.categoryId ? Number(q.categoryId) : undefined,
      minPrice: q.minPrice ? Number(q.minPrice) : undefined,
      maxPrice: q.maxPrice ? Number(q.maxPrice) : undefined,
      minRating: q.minRating ? Number(q.minRating) : undefined,
      sortBy: q.sortBy, sortOrder: (q.sortOrder as 'asc' | 'desc') ?? 'desc',
      skillIds: q.skillIds ? q.skillIds.split(',').map(Number) : undefined,
    });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function searchProfiles(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.searchProfiles({
      query: q.q, page: Number(q.page) || 1, limit: Number(q.limit) || 20,
      skills: q.skills ? q.skills.split(',').map((s) => s.trim()) : undefined,
      collegeId: q.collegeId ? Number(q.collegeId) : undefined,
    });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function searchSuggestions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.suggestions((req.query.q as string) ?? '');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
