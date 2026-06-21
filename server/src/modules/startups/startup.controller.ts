import type { Request, Response, NextFunction } from 'express';
import { StartupService } from './startup.service.js';
import { ApplicationService } from './application.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const startupSvc = new StartupService();
const appSvc = new ApplicationService();

export async function createStartup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await startupSvc.create(req.user.id, req.body as Parameters<StartupService['create']>[1]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function browseStartups(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const q = req.query as Record<string, string | undefined>;
    const { data, meta } = await startupSvc.browse({
      page: Number(q.page) || 1, limit: Number(q.limit) || 20,
      stage: q.stage, search: q.search, campusId: q.campusId ? Number(q.campusId) : undefined,
    });
    ApiResponse.paginated(res, data, meta);
  } catch (e) { next(e); }
}

export async function getStartup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await startupSvc.findById(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function updateStartup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await startupSvc.update(Number(req.params.id), req.user.id, req.body as Record<string, unknown>);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function archiveStartup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await startupSvc.archive(Number(req.params.id), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}

// Applications
export async function applyToStartup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await appSvc.apply(req.user.id, Number(req.params.id), req.body as { message: string; portfolio?: unknown[]; position?: string });
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function listApplications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const status = req.query.status as string | undefined;
    const data = await appSvc.listForProject(Number(req.params.id), req.user.id, status);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function myApplications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await appSvc.listMyApplications(req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function updateApplicationStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const { status } = req.body as { status: string };
    const data = await appSvc.updateStatus(Number(req.params.appId), req.user.id, status);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function withdrawApplication(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    await appSvc.withdraw(Number(req.params.appId), req.user.id);
    ApiResponse.noContent(res);
  } catch (e) { next(e); }
}
