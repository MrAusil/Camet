import type { Request, Response, NextFunction } from 'express';
import { FraudService } from './fraud.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const svc = new FraudService();

export async function getUnresolved(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getUnresolved();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getHighRiskUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getHighRiskUsers();
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getUserRisk(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getUserRiskScore(Number(req.params.userId));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function resolveEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.resolve(Number(req.params.id));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
