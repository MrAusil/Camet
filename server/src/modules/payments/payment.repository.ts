import { prisma } from '../../common/database/index.js';
import type { Prisma, PaymentRecord } from '@prisma/client';

export class PaymentRepository {
  async create(data: Prisma.PaymentRecordCreateInput): Promise<PaymentRecord> {
    return prisma.paymentRecord.create({ data });
  }

  async findByIdempotencyKey(key: string): Promise<PaymentRecord | null> {
    return prisma.paymentRecord.findUnique({ where: { idempotencyKey: key } });
  }

  async findByOrderId(orderId: number): Promise<PaymentRecord[]> {
    return prisma.paymentRecord.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateProviderData(id: number, data: {
    providerRef?: string;
    providerStatus?: string;
    providerEvents?: Prisma.InputJsonValue;
    webhookData?: Prisma.InputJsonValue;
    retryCount?: number;
    failureReason?: string;
  }): Promise<PaymentRecord> {
    return prisma.paymentRecord.update({ where: { id }, data });
  }
}
