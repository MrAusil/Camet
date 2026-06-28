import type { Request, Response, NextFunction } from 'express';
import { RevenueService, ReportingService } from './revenue.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const revSvc = new RevenueService();
const reportSvc = new ReportingService();

export async function getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await revSvc.getDashboard();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getMRR(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await revSvc.getMRR();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function createSnapshot(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await revSvc.createDailySnapshot();
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getSnapshots(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const startDate = new Date(req.query.startDate as string || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const endDate = new Date(req.query.endDate as string || new Date());
    const data = await revSvc.getSnapshots(startDate, endDate);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getEscrowSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await reportSvc.getEscrowSummary();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getSubscriptionSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await reportSvc.getSubscriptionSummary();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getPayoutSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await reportSvc.getPayoutSummary();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
