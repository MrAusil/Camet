export interface PaymentOrderInput {
  orderId: number;
  amount: number;
  currency: string;
  description: string;
  metadata?: Record<string, unknown>;
  idempotencyKey: string;
}

export interface PaymentOrderResult {
  providerRef: string;
  providerStatus: string;
  redirectUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentVerifyInput {
  providerRef: string;
  orderId: number;
}

export interface PaymentVerifyResult {
  verified: boolean;
  providerStatus: string;
  amount: number;
  currency: string;
  metadata?: Record<string, unknown>;
}

export interface RefundInput {
  providerRef: string;
  amount: number;
  reason: string;
  idempotencyKey: string;
}

export interface RefundResult {
  refundRef: string;
  status: string;
  amount: number;
  metadata?: Record<string, unknown>;
}

export interface IPaymentProvider {
  readonly name: string;

  createOrder(input: PaymentOrderInput): Promise<PaymentOrderResult>;
  verifyPayment(input: PaymentVerifyInput): Promise<PaymentVerifyResult>;
  refund(input: RefundInput): Promise<RefundResult>;
  getStatus(providerRef: string): Promise<{ status: string; metadata?: Record<string, unknown> }>;
  verifyWebhookSignature(payload: string, signature: string): boolean;
}
