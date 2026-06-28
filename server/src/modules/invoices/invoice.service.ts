import { prisma } from '../../common/database/index.js';
import { NotFoundError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import type { Prisma, InvoiceStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

let invoiceCounter = 0;

function generateInvoiceNumber(): string {
  invoiceCounter++;
  const date = new Date();
  const yy = date.getFullYear().toString().slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const seq = String(invoiceCounter).padStart(6, '0');
  return `CAMET-${yy}${mm}-${seq}`;
}

export class InvoiceService {
  async generate(orderId: number, buyerId: number, sellerId: number, amount: number, commission: number): Promise<unknown> {
    const netAmount = amount - commission;
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(),
        orderId, buyerId, sellerId,
        amount: new Decimal(amount),
        commission: new Decimal(commission),
        netAmount: new Decimal(netAmount),
        status: 'invoice_draft',
      },
    });

    eventBus.emit(EventTypes.INVOICE_CREATED as EventType, { invoiceId: invoice.id, orderId });
    return invoice;
  }

  async issue(invoiceId: number): Promise<unknown> {
    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: 'issued', issuedAt: new Date() },
    });
    eventBus.emit(EventTypes.INVOICE_ISSUED as EventType, { invoiceId });
    return updated;
  }

  async markPaid(invoiceId: number): Promise<unknown> {
    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: 'invoice_paid', paidAt: new Date() },
    });
    eventBus.emit(EventTypes.INVOICE_PAID as EventType, { invoiceId });
    return updated;
  }

  async getByOrder(orderId: number): Promise<unknown> {
    return prisma.invoice.findUnique({ where: { orderId } });
  }

  async getByUser(userId: number, role: 'buyer' | 'seller'): Promise<unknown[]> {
    const where = role === 'buyer' ? { buyerId: userId } : { sellerId: userId };
    return prisma.invoice.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async getByNumber(invoiceNumber: string): Promise<unknown> {
    const invoice = await prisma.invoice.findUnique({ where: { invoiceNumber } });
    if (!invoice) throw new NotFoundError('Invoice');
    return invoice;
  }
}
