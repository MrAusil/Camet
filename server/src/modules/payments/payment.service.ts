import { v4 as uuidv4 } from 'uuid';
import { ProviderFactory } from './providers/provider-factory.js';
import { PaymentRepository } from './payment.repository.js';
import { NotFoundError, BadRequestError, ConflictError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { paymentConfig } from '../../common/config/index.js';
import type { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class PaymentService {
  private repo = new PaymentRepository();
  private provider = ProviderFactory.getProvider();

  async initiatePayment(orderId: number, amount: number, options: {
    currency?: string; description?: string; metadata?: Record<string, unknown>;
  } = {}): Promise<unknown> {
    const idempotencyKey = `pay_${orderId}_${Date.now()}`;

    // Idempotency check
    const existing = await this.repo.findByIdempotencyKey(idempotencyKey);
    if (existing) return existing;

    const providerResult = await this.provider.createOrder({
      orderId, amount,
      currency: options.currency ?? paymentConfig.currency,
      description: options.description ?? `Payment for order #${orderId}`,
      metadata: options.metadata,
      idempotencyKey,
    });

    const record = await this.repo.create({
      order: { connect: { id: orderId } },
      providerName: this.provider.name,
      providerRef: providerResult.providerRef,
      providerStatus: providerResult.providerStatus,
      amount: new Decimal(amount),
      currency: options.currency ?? paymentConfig.currency,
      idempotencyKey,
      metadata: (providerResult.metadata ?? {}) as Prisma.InputJsonValue,
    });

    eventBus.emit(EventTypes.PAYMENT_INITIATED as EventType, {
      paymentId: record.id, orderId, amount,
    });

    return { record, redirectUrl: providerResult.redirectUrl };
  }

  async verifyPayment(providerRef: string, orderId: number): Promise<unknown> {
    const result = await this.provider.verifyPayment({ providerRef, orderId });

    const records = await this.repo.findByOrderId(orderId);
    const record = records.find(r => r.providerRef === providerRef);

    if (record) {
      await this.repo.updateProviderData(record.id, {
        providerStatus: result.providerStatus,
        providerEvents: [{ event: 'verified', at: new Date().toISOString(), result }] as unknown as Prisma.InputJsonValue,
      });
    }

    if (result.verified) {
      eventBus.emit(EventTypes.PAYMENT_SUCCESS as EventType, { orderId, providerRef });
    } else {
      eventBus.emit(EventTypes.PAYMENT_FAILED as EventType, { orderId, providerRef });
    }

    return result;
  }

  async refundPayment(orderId: number, amount: number, reason: string): Promise<unknown> {
    const records = await this.repo.findByOrderId(orderId);
    const capturedRecord = records.find(r => r.providerStatus === 'captured');
    if (!capturedRecord || !capturedRecord.providerRef) {
      throw new NotFoundError('Captured payment record');
    }

    const result = await this.provider.refund({
      providerRef: capturedRecord.providerRef,
      amount, reason,
      idempotencyKey: `refund_${orderId}_${Date.now()}`,
    });

    await this.repo.updateProviderData(capturedRecord.id, {
      providerStatus: 'refunded',
    });

    eventBus.emit(EventTypes.PAYMENT_REFUNDED as EventType, {
      orderId, amount, refundRef: result.refundRef,
    });

    return result;
  }

  async getPaymentsByOrder(orderId: number): Promise<unknown[]> {
    return this.repo.findByOrderId(orderId);
  }
}
