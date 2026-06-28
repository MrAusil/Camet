import { prisma } from '../../common/database/index.js';
import { paymentConfig } from '../../common/config/index.js';
import type { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class CommissionService {
  calculateRate(options: {
    amount: number; categoryId?: number; subscriptionPlan?: string; sellerVolume?: number;
  }): { rate: number; tier: string } {
    let rate = paymentConfig.commission.defaultRate;
    let tier = 'default';

    // Tier-based override
    if (options.sellerVolume !== undefined) {
      for (const t of paymentConfig.commission.tiers) {
        if (options.sellerVolume >= t.minVolume && options.sellerVolume <= t.maxVolume) {
          rate = t.rate;
          tier = `volume_${t.minVolume}_${t.maxVolume}`;
          break;
        }
      }
    }

    // Category override
    if (options.categoryId) {
      const categoryRate = paymentConfig.commission.categoryOverrides[String(options.categoryId)];
      if (categoryRate !== undefined) {
        rate = categoryRate;
        tier = `category_${options.categoryId}`;
      }
    }

    // Subscription discount
    if (options.subscriptionPlan) {
      const discount = paymentConfig.commission.subscriptionDiscounts[options.subscriptionPlan] ?? 0;
      rate = Math.max(0.01, rate - discount);
      tier = `${tier}_sub_${options.subscriptionPlan}`;
    }

    return { rate: Math.round(rate * 10000) / 10000, tier };
  }

  calculateAmount(sourceAmount: number, rate: number): number {
    return Math.round(sourceAmount * rate * 100) / 100;
  }

  async record(orderId: number, escrowId: number | null, sourceAmount: number, options: {
    categoryId?: number; subscriptionPlan?: string; sellerVolume?: number;
  } = {}): Promise<unknown> {
    const { rate, tier } = this.calculateRate({ amount: sourceAmount, ...options });
    const commissionAmount = this.calculateAmount(sourceAmount, rate);

    return prisma.commissionRecord.create({
      data: {
        orderId,
        escrowId,
        rate: new Decimal(rate),
        sourceAmount: new Decimal(sourceAmount),
        commissionAmount: new Decimal(commissionAmount),
        tier,
        categoryId: options.categoryId,
        subscriptionPlan: options.subscriptionPlan,
      },
    });
  }

  async getByOrder(orderId: number): Promise<unknown> {
    return prisma.commissionRecord.findUnique({ where: { orderId } });
  }

  async getAll(options: { limit?: number; offset?: number } = {}): Promise<{ data: unknown[]; total: number }> {
    const [data, total] = await Promise.all([
      prisma.commissionRecord.findMany({
        orderBy: { createdAt: 'desc' },
        take: options.limit ?? 50,
        skip: options.offset ?? 0,
      }),
      prisma.commissionRecord.count(),
    ]);
    return { data, total };
  }

  async getTotalRevenue(): Promise<{ total: string; count: number }> {
    const result = await prisma.commissionRecord.aggregate({
      _sum: { commissionAmount: true },
      _count: { id: true },
    });
    return {
      total: result._sum.commissionAmount?.toString() ?? '0',
      count: result._count.id,
    };
  }
}
