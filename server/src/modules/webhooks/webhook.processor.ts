import { prisma } from '../../common/database/index.js';
import { createHmac } from 'node:crypto';
import { paymentConfig } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';
import type { Prisma } from '@prisma/client';

export class WebhookProcessor {
  async logEvent(provider: string, eventType: string, payload: unknown, signature?: string): Promise<number> {
    const event = await prisma.webhookEvent.create({
      data: {
        provider, eventType,
        payload: payload as Prisma.InputJsonValue,
        signature,
        verified: false,
      },
    });
    return event.id;
  }

  verifySignature(provider: string, payload: string, signature: string): boolean {
    switch (provider) {
      case 'simulated': {
        const expected = createHmac('sha256', paymentConfig.webhookSecret)
          .update(payload)
          .digest('hex');
        return signature === expected;
      }
      // Future: case 'razorpay': ...
      // Future: case 'stripe': ...
      default:
        logger.warn(`Unknown webhook provider: ${provider}`);
        return false;
    }
  }

  async markVerified(eventId: number): Promise<void> {
    await prisma.webhookEvent.update({
      where: { id: eventId },
      data: { verified: true },
    });
  }

  async markProcessed(eventId: number, error?: string): Promise<void> {
    await prisma.webhookEvent.update({
      where: { id: eventId },
      data: { processedAt: new Date(), error },
    });
  }

  async processEvent(eventId: number, provider: string, eventType: string, payload: unknown): Promise<void> {
    try {
      const handler = this.getHandler(eventType);
      if (handler) {
        await handler(payload);
      } else {
        logger.info(`No handler for webhook event: ${provider}/${eventType}`);
      }
      await this.markProcessed(eventId);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      logger.error(`Webhook processing error: ${errorMsg}`, { eventId, provider, eventType });
      await this.markProcessed(eventId, errorMsg);
    }
  }

  private getHandler(eventType: string): ((payload: unknown) => Promise<void>) | null {
    const handlers: Record<string, (payload: unknown) => Promise<void>> = {
      'payment.captured': this.handlePaymentCaptured.bind(this),
      'payment.failed': this.handlePaymentFailed.bind(this),
      'refund.processed': this.handleRefundProcessed.bind(this),
      'subscription.charged': this.handleSubscriptionCharged.bind(this),
      'dispute.created': this.handleDisputeCreated.bind(this),
    };
    return handlers[eventType] ?? null;
  }

  private async handlePaymentCaptured(payload: unknown): Promise<void> {
    const data = payload as Record<string, unknown>;
    const providerRef = data.providerRef as string | undefined;
    if (!providerRef) return;

    await prisma.paymentRecord.updateMany({
      where: { providerRef },
      data: { providerStatus: 'captured', webhookData: data as Prisma.InputJsonValue },
    });

    logger.info(`Payment captured via webhook: ${providerRef}`);
  }

  private async handlePaymentFailed(payload: unknown): Promise<void> {
    const data = payload as Record<string, unknown>;
    const providerRef = data.providerRef as string | undefined;
    if (!providerRef) return;

    await prisma.paymentRecord.updateMany({
      where: { providerRef },
      data: {
        providerStatus: 'failed',
        failureReason: (data.reason as string) ?? 'Unknown failure',
        webhookData: data as Prisma.InputJsonValue,
      },
    });

    logger.warn(`Payment failed via webhook: ${providerRef}`);
  }

  private async handleRefundProcessed(payload: unknown): Promise<void> {
    const data = payload as Record<string, unknown>;
    logger.info(`Refund processed via webhook`, data);
  }

  private async handleSubscriptionCharged(payload: unknown): Promise<void> {
    const data = payload as Record<string, unknown>;
    logger.info(`Subscription charged via webhook`, data);
  }

  private async handleDisputeCreated(payload: unknown): Promise<void> {
    const data = payload as Record<string, unknown>;
    logger.info(`Dispute created via webhook`, data);
  }
}
