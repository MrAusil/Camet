import { v4 as uuidv4 } from 'uuid';
import { createHmac } from 'node:crypto';
import { paymentConfig } from '../../../common/config/index.js';
import type {
  IPaymentProvider,
  PaymentOrderInput,
  PaymentOrderResult,
  PaymentVerifyInput,
  PaymentVerifyResult,
  RefundInput,
  RefundResult,
} from './payment-provider.interface.js';

/**
 * Simulated payment provider for development and testing.
 * Returns successful results without making external API calls.
 * Replace with Razorpay/Stripe/Cashfree in production via ProviderFactory.
 */
export class SimulatedProvider implements IPaymentProvider {
  readonly name = 'simulated';

  async createOrder(input: PaymentOrderInput): Promise<PaymentOrderResult> {
    const providerRef = `sim_pay_${uuidv4().slice(0, 12)}`;

    return {
      providerRef,
      providerStatus: 'created',
      redirectUrl: `http://localhost:4000/simulated-checkout/${providerRef}`,
      metadata: {
        simulatedAt: new Date().toISOString(),
        orderId: input.orderId,
        amount: input.amount,
        currency: input.currency,
      },
    };
  }

  async verifyPayment(input: PaymentVerifyInput): Promise<PaymentVerifyResult> {
    return {
      verified: true,
      providerStatus: 'captured',
      amount: 0, // Will be resolved from the record
      currency: paymentConfig.currency,
      metadata: {
        simulatedVerification: true,
        providerRef: input.providerRef,
        verifiedAt: new Date().toISOString(),
      },
    };
  }

  async refund(input: RefundInput): Promise<RefundResult> {
    const refundRef = `sim_rfnd_${uuidv4().slice(0, 12)}`;

    return {
      refundRef,
      status: 'processed',
      amount: input.amount,
      metadata: {
        simulatedRefund: true,
        reason: input.reason,
        processedAt: new Date().toISOString(),
      },
    };
  }

  async getStatus(providerRef: string): Promise<{ status: string; metadata?: Record<string, unknown> }> {
    return {
      status: 'captured',
      metadata: {
        providerRef,
        simulatedStatus: true,
        checkedAt: new Date().toISOString(),
      },
    };
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    const expectedSignature = createHmac('sha256', paymentConfig.webhookSecret)
      .update(payload)
      .digest('hex');
    return signature === expectedSignature;
  }
}
