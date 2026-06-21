import type { Request, Response, NextFunction } from 'express';
import { ServiceService } from './service.service.js';
import { ServicePackageService, ServiceFaqService, ServiceRequirementService } from './service-sub.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new ServiceService();
const pkgSvc = new ServicePackageService();
const faqSvc = new ServiceFaqService();
const reqSvc = new ServiceRequirementService();

// ─── Services CRUD ──────────────────────────────────

export async function browseServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await svc.browse({
      page: Number(q.page) || 1, limit: Number(q.limit) || 20,
      sortBy: q.sortBy, sortOrder: (q.sortOrder as 'asc' | 'desc') ?? 'desc',
      categoryId: q.categoryId ? Number(q.categoryId) : undefined,
      search: q.search,
      tags: q.tags ? q.tags.split(',').map((t) => t.trim()) : undefined,
      minPrice: q.minPrice ? Number(q.minPrice) : undefined,
      maxPrice: q.maxPrice ? Number(q.maxPrice) : undefined,
      minRating: q.minRating ? Number(q.minRating) : undefined,
      campusId: q.campusId ? Number(q.campusId) : undefined,
    });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getServiceBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await svc.findBySlug(req.params.slug as string);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getMyServices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const status = req.query.status as string | undefined;
    const data = await svc.findByOwner(req.user.id, status);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.create(req.user.id, req.body as Parameters<ServiceService['create']>[1]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updateService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.update(Number(req.params.id), req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function publishService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'published');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function pauseService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'paused');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function archiveService(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'archived');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

// ─── Packages ────────────────────────────────────────

export async function listPackages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await pkgSvc.listByService(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createPackage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await pkgSvc.create(Number(req.params.id), req.user.id, req.body as Parameters<ServicePackageService['create']>[2]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updatePackage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await pkgSvc.update(Number(req.params.id), Number(req.params.packageId), req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deletePackage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await pkgSvc.remove(Number(req.params.id), Number(req.params.packageId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

// ─── FAQs ────────────────────────────────────────────

export async function listFaqs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await faqSvc.listByService(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createFaq(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await faqSvc.create(Number(req.params.id), req.user.id, req.body as Parameters<ServiceFaqService['create']>[2]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function updateFaq(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await faqSvc.update(Number(req.params.id), Number(req.params.faqId), req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deleteFaq(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await faqSvc.remove(Number(req.params.id), Number(req.params.faqId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

// ─── Requirements ────────────────────────────────────

export async function listRequirements(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await reqSvc.listByService(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createRequirement(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await reqSvc.create(Number(req.params.id), req.user.id, req.body as Parameters<ServiceRequirementService['create']>[2]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}
