import type { Request, Response, NextFunction } from 'express';
import { OrderService } from './order.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';

const svc = new OrderService();

export async function createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.create(req.user.id, req.body as Parameters<OrderService['create']>[1]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.findByUuid(req.params.uuid as string, req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const role = (req.query.role as 'buying' | 'selling') ?? 'buying';
    const status = req.query.status as string | undefined;
    const data = await svc.listMyOrders(req.user.id, role, status);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function payOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'active', 'Payment confirmed');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function deliverOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'submitted', (req.body as { note?: string }).note);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function requestRevision(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'revision_requested', (req.body as { note?: string }).note);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function completeOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'completed', 'Order completed');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function cancelOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'cancelled', (req.body as { note?: string }).note);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function disputeOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.transition(Number(req.params.id), req.user.id, 'disputed', (req.body as { note?: string }).note);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getTimeline(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getTimeline(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function addDeliverable(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.addDeliverable(Number(req.params.id), req.user.id, req.body as Parameters<OrderService['addDeliverable']>[2]);
    ApiResponse.created(res, data);
  } catch (e) { next(e); }
}

export async function getDeliverables(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getDeliverables(Number(req.params.id), req.user.id);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
