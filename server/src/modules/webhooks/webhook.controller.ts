import type { Request, Response, NextFunction } from 'express';
import { WebhookProcessor } from './webhook.processor.js';
import { ApiResponse } from '../../common/utils/index.js';
import { logger } from '../../common/logging/index.js';

const processor = new WebhookProcessor();

/**
 * @swagger
 * /webhooks/{provider}:
 *   post:
 *     tags: [Webhooks]
 *     summary: Receive webhook from payment provider
 *     description: No auth — signature verified
 */
export async function handleWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const provider = req.params.provider as string;
    const signature = (req.headers['x-webhook-signature'] ?? req.headers['x-razorpay-signature'] ?? req.headers['stripe-signature'] ?? '') as string;
    const payload = JSON.stringify(req.body);

    // Log the raw event
    const eventType = (req.body as Record<string, unknown>).event as string ?? 'unknown';
    const eventId = await processor.logEvent(provider, eventType, req.body, signature);

    // Verify signature
    const isValid = processor.verifySignature(provider, payload, signature);
    if (!isValid) {
      logger.warn(`Invalid webhook signature from ${provider}`, { eventId });
      res.status(400).json({ error: 'Invalid signature' });
      return;
    }

    await processor.markVerified(eventId);

    // Process asynchronously
    processor.processEvent(eventId, provider, eventType, req.body).catch((err) => {
      logger.error('Webhook async processing failed', { eventId, error: err });
    });

    // Always respond 200 quickly
    res.status(200).json({ received: true, eventId });
  } catch (e) { next(e); }
}

export async function listEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { prisma } = await import('../../common/database/index.js');
    const events = await prisma.webhookEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: Number(req.query.limit) || 50,
      skip: Number(req.query.offset) || 0,
    });
    ApiResponse.success(res, events);
  } catch (e) { next(e); }
}
