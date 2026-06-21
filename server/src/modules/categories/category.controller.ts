import type { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service.js';
import { ApiResponse } from '../../common/utils/index.js';

const svc = new CategoryService();

export async function listCategories(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.findAll();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function listCategoriesWithCounts(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.findAllWithCounts();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getCategoryBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.findBySlug(req.params.slug as string);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.create(req.body as { name: string; slug: string; description?: string; icon?: string; parentId?: number; sortOrder?: number });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.update(Number(req.params.id), req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await svc.remove(Number(req.params.id));
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}
