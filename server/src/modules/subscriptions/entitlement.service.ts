import { prisma } from '../../common/database/index.js';

const PLAN_FEATURES: Record<string, string[]> = {
  free: [],
  pro: ['featured_placement', 'advanced_analytics', 'priority_support', 'unlimited_collections'],
  elite: ['featured_placement', 'advanced_analytics', 'priority_support', 'unlimited_collections', 'premium_profile', 'boost_credits', 'custom_portfolio_themes'],
  enterprise: ['featured_placement', 'advanced_analytics', 'priority_support', 'unlimited_collections', 'premium_profile', 'boost_credits', 'custom_portfolio_themes', 'dedicated_support', 'api_access'],
};

export class EntitlementService {
  async hasFeature(userId: number, feature: string): Promise<boolean> {
    const entitlement = await prisma.entitlement.findUnique({
      where: { userId_feature: { userId, feature } },
    });
    if (!entitlement) return false;
    if (entitlement.expiresAt && entitlement.expiresAt < new Date()) return false;
    return true;
  }

  async getFeatures(userId: number): Promise<string[]> {
    const entitlements = await prisma.entitlement.findMany({
      where: {
        userId,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
    });
    return entitlements.map(e => e.feature);
  }

  async grantFeature(userId: number, feature: string, subscriptionId?: number, expiresAt?: Date): Promise<void> {
    await prisma.entitlement.upsert({
      where: { userId_feature: { userId, feature } },
      create: { userId, feature, subscriptionId, expiresAt },
      update: { subscriptionId, expiresAt },
    });
  }

  async revokeFeature(userId: number, feature: string): Promise<void> {
    await prisma.entitlement.deleteMany({ where: { userId, feature } });
  }

  async grantPlanFeatures(userId: number, plan: string, subscriptionId: number, expiresAt: Date): Promise<void> {
    const features = PLAN_FEATURES[plan] ?? [];
    for (const feature of features) {
      await this.grantFeature(userId, feature, subscriptionId, expiresAt);
    }
  }

  async revokePlanFeatures(userId: number): Promise<void> {
    await prisma.entitlement.deleteMany({ where: { userId } });
  }

  async checkEntitlement(userId: number, requiredFeature: string): Promise<{ allowed: boolean; plan?: string }> {
    const has = await this.hasFeature(userId, requiredFeature);
    if (has) {
      const sub = await prisma.subscription.findUnique({ where: { userId } });
      return { allowed: true, plan: sub?.plan };
    }
    return { allowed: false };
  }
}
