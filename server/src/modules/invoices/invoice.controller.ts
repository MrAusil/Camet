import type { Request, Response, NextFunction } from 'express';
import { InvoiceService } from './invoice.service.js';
import { ApiResponse } from '../../common/utils/index.js';
import { UnauthorizedError } from '../../common/errors/index.js';
const svc = new InvoiceService();

export async function getMyInvoices(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const role = (req.query.role as string) === 'seller' ? 'seller' : 'buyer';
    const data = await svc.getByUser(req.user.id, role as 'buyer' | 'seller');
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getInvoiceByNumber(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getByNumber(req.params.invoiceNumber as string);
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}

export async function getInvoiceByOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) throw new UnauthorizedError();
    const data = await svc.getByOrder(Number(req.params.orderId));
    ApiResponse.success(res, data);
  } catch (e) { next(e); }
}
