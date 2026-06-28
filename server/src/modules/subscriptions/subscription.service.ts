import { prisma } from '../../common/database/index.js';
import { WalletService } from '../wallets/wallet.service.js';
import { NotFoundError, BadRequestError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { paymentConfig } from '../../common/config/index.js';
import type { Prisma, SubscriptionPlan, BillingCycle, SubscriptionStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { EntitlementService } from './entitlement.service.js';

const PLAN_FEATURES: Record<string, string[]> = {
  free: [],
  pro: ['featured_placement', 'advanced_analytics', 'priority_support', 'unlimited_collections'],
  elite: ['featured_placement', 'advanced_analytics', 'priority_support', 'unlimited_collections', 'premium_profile', 'boost_credits', 'custom_portfolio_themes'],
  enterprise: ['featured_placement', 'advanced_analytics', 'priority_support', 'unlimited_collections', 'premium_profile', 'boost_credits', 'custom_portfolio_themes', 'dedicated_support', 'api_access'],
};

function getBillingDays(cycle: string): number {
  switch (cycle) {
    case 'monthly': return 30;
    case 'quarterly': return 90;
    case 'yearly': return 365;
    default: return 30;
  }
}

export class SubscriptionService {
  private walletService = new WalletService();
  private entitlementService = new EntitlementService();

  async subscribe(userId: number, plan: string, billingCycle: string): Promise<unknown> {
    if (plan === 'free') {
      return this.createFreePlan(userId);
    }

    const price = paymentConfig.subscription.plans[plan]?.[billingCycle];
    if (price === undefined) throw new BadRequestError(`Invalid plan/cycle: ${plan}/${billingCycle}`);

    // Charge wallet
    await this.walletService.debit(userId, price, 'subscription', {
      referenceType: 'subscription',
      description: `${plan} subscription (${billingCycle})`,
      idempotencyKey: `sub_${userId}_${plan}_${billingCycle}_${Date.now()}`,
    });

    const expiresAt = new Date(Date.now() + getBillingDays(billingCycle) * 24 * 60 * 60 * 1000);

    const subscription = await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        plan: plan as SubscriptionPlan,
        billingCycle: billingCycle as BillingCycle,
        price: new Decimal(price),
        status: 'sub_active',
        expiresAt,
        renewsAt: expiresAt,
      },
      update: {
        plan: plan as SubscriptionPlan,
        billingCycle: billingCycle as BillingCycle,
        price: new Decimal(price),
        status: 'sub_active',
        startedAt: new Date(),
        expiresAt,
        renewsAt: expiresAt,
        cancelledAt: null,
      },
    });

    // Grant entitlements
    await this.entitlementService.grantPlanFeatures(userId, plan, subscription.id, expiresAt);

    eventBus.emit(EventTypes.SUBSCRIPTION_CREATED as EventType, {
      userId, plan, billingCycle, subscriptionId: subscription.id,
    });

    return subscription;
  }

  private async createFreePlan(userId: number): Promise<unknown> {
    return prisma.subscription.upsert({
      where: { userId },
      create: { userId, plan: 'free', status: 'sub_active', price: new Decimal(0) },
      update: { plan: 'free', status: 'sub_active', price: new Decimal(0), cancelledAt: null },
    });
  }

  async cancel(userId: number): Promise<unknown> {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (!subscription) throw new NotFoundError('Subscription');
    if (subscription.plan === 'free') throw new BadRequestError('Cannot cancel free plan');

    const updated = await prisma.subscription.update({
      where: { userId },
      data: { status: 'sub_cancelled', cancelledAt: new Date() },
    });

    await this.entitlementService.revokePlanFeatures(userId);

    eventBus.emit(EventTypes.SUBSCRIPTION_CANCELLED as EventType, {
      userId, plan: subscription.plan,
    });

    return updated;
  }

  async getCurrent(userId: number): Promise<unknown> {
    return prisma.subscription.findUnique({
      where: { userId },
      include: { entitlements: true },
    });
  }

  async getPlans(): Promise<unknown[]> {
    const configs = await prisma.subscriptionPlanConfig.findMany({
      where: { isActive: true },
      orderBy: [{ plan: 'asc' }, { billingCycle: 'asc' }],
    });

    if (configs.length === 0) {
      return Object.entries(paymentConfig.subscription.plans).map(([plan, cycles]) => ({
        plan,
        features: PLAN_FEATURES[plan] ?? [],
        pricing: cycles,
      }));
    }

    return configs;
  }

  async renew(userId: number): Promise<unknown> {
    const subscription = await prisma.subscription.findUnique({ where: { userId } });
    if (!subscription) throw new NotFoundError('Subscription');
    if (subscription.status !== 'sub_active') throw new BadRequestError('Subscription is not active');

    const price = Number(subscription.price);
    if (price > 0) {
      await this.walletService.debit(userId, price, 'subscription', {
        referenceType: 'subscription', referenceId: subscription.id,
        description: `Subscription renewal — ${subscription.plan}`,
        idempotencyKey: `sub_renew_${userId}_${Date.now()}`,
      });
    }

    const newExpiry = new Date(Date.now() + getBillingDays(subscription.billingCycle) * 24 * 60 * 60 * 1000);

    const updated = await prisma.subscription.update({
      where: { userId },
      data: { expiresAt: newExpiry, renewsAt: newExpiry },
    });

    await this.entitlementService.grantPlanFeatures(userId, subscription.plan, subscription.id, newExpiry);

    eventBus.emit(EventTypes.SUBSCRIPTION_RENEWED as EventType, { userId });
    return updated;
  }
}
