import { prisma } from '../../common/database/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import type { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class RevenueService {
  async createDailySnapshot(date?: Date): Promise<unknown> {
    const snapshotDate = date ?? new Date();
    snapshotDate.setHours(0, 0, 0, 0);

    const dayStart = new Date(snapshotDate);
    const dayEnd = new Date(snapshotDate);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const [gmvResult, commissionResult, escrowResult, subResult, boostResult, referralResult, ordersCount, newSubs, activeSubs] = await Promise.all([
      prisma.order.aggregate({ where: { createdAt: { gte: dayStart, lt: dayEnd } }, _sum: { totalPrice: true } }),
      prisma.commissionRecord.aggregate({ where: { createdAt: { gte: dayStart, lt: dayEnd } }, _sum: { commissionAmount: true } }),
      prisma.escrow.aggregate({ where: { createdAt: { gte: dayStart, lt: dayEnd } }, _sum: { amount: true } }),
      prisma.walletTransaction.aggregate({ where: { type: 'subscription', createdAt: { gte: dayStart, lt: dayEnd }, status: 'completed' }, _sum: { amount: true } }),
      prisma.walletTransaction.aggregate({ where: { type: 'boost_purchase', createdAt: { gte: dayStart, lt: dayEnd }, status: 'completed' }, _sum: { amount: true } }),
      prisma.walletTransaction.aggregate({ where: { type: 'referral_reward', createdAt: { gte: dayStart, lt: dayEnd }, status: 'completed' }, _sum: { amount: true } }),
      prisma.order.count({ where: { createdAt: { gte: dayStart, lt: dayEnd } } }),
      prisma.subscription.count({ where: { createdAt: { gte: dayStart, lt: dayEnd }, plan: { not: 'free' } } }),
      prisma.subscription.count({ where: { status: 'sub_active', plan: { not: 'free' } } }),
    ]);

    const gmv = Number(gmvResult._sum.totalPrice ?? 0);
    const platformRevenue = Number(commissionResult._sum.commissionAmount ?? 0);
    const escrowVolume = Number(escrowResult._sum.amount ?? 0);
    const subscriptionRevenue = Number(subResult._sum.amount ?? 0);
    const boostRevenue = Number(boostResult._sum.amount ?? 0);
    const referralPayouts = Number(referralResult._sum.amount ?? 0);
    const netRevenue = platformRevenue + subscriptionRevenue + boostRevenue - referralPayouts;

    const snapshot = await prisma.revenueSnapshot.upsert({
      where: { date: snapshotDate },
      create: {
        date: snapshotDate,
        gmv: new Decimal(gmv),
        platformRevenue: new Decimal(platformRevenue),
        escrowVolume: new Decimal(escrowVolume),
        subscriptionRevenue: new Decimal(subscriptionRevenue),
        boostRevenue: new Decimal(boostRevenue),
        referralPayouts: new Decimal(referralPayouts),
        netRevenue: new Decimal(netRevenue),
        totalOrders: ordersCount,
        newSubscriptions: newSubs,
        activeSubscriptions: activeSubs,
      },
      update: {
        gmv: new Decimal(gmv),
        platformRevenue: new Decimal(platformRevenue),
        escrowVolume: new Decimal(escrowVolume),
        subscriptionRevenue: new Decimal(subscriptionRevenue),
        boostRevenue: new Decimal(boostRevenue),
        referralPayouts: new Decimal(referralPayouts),
        netRevenue: new Decimal(netRevenue),
        totalOrders: ordersCount,
        newSubscriptions: newSubs,
        activeSubscriptions: activeSubs,
      },
    });

    eventBus.emit(EventTypes.REVENUE_SNAPSHOT_CREATED as EventType, { date: snapshotDate });
    return snapshot;
  }

  async getSnapshots(startDate: Date, endDate: Date): Promise<unknown[]> {
    return prisma.revenueSnapshot.findMany({
      where: { date: { gte: startDate, lte: endDate } },
      orderBy: { date: 'asc' },
    });
  }

  async getMRR(): Promise<{ mrr: string; arr: string }> {
    const activeSubs = await prisma.subscription.findMany({
      where: { status: 'sub_active', plan: { not: 'free' } },
    });

    let monthlyRevenue = 0;
    for (const sub of activeSubs) {
      const price = Number(sub.price);
      switch (sub.billingCycle) {
        case 'monthly': monthlyRevenue += price; break;
        case 'quarterly': monthlyRevenue += price / 3; break;
        case 'yearly': monthlyRevenue += price / 12; break;
      }
    }

    return {
      mrr: monthlyRevenue.toFixed(2),
      arr: (monthlyRevenue * 12).toFixed(2),
    };
  }

  async getDashboard(): Promise<unknown> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [snapshots, mrr, totalCommissions, activeEscrows, pendingPayouts] = await Promise.all([
      this.getSnapshots(thirtyDaysAgo, today),
      this.getMRR(),
      prisma.commissionRecord.aggregate({ _sum: { commissionAmount: true }, _count: { id: true } }),
      prisma.escrow.count({ where: { status: { in: ['funded', 'locked', 'partially_released'] } } }),
      prisma.payout.count({ where: { status: 'payout_pending' } }),
    ]);

    return {
      mrr, snapshots, activeEscrows, pendingPayouts,
      totalCommissionRevenue: totalCommissions._sum.commissionAmount?.toString() ?? '0',
      totalTransactions: totalCommissions._count.id,
    };
  }
}

export class ReportingService {
  async getWalletSummary(userId: number): Promise<unknown> {
    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) return null;

    const txByType = await prisma.walletTransaction.groupBy({
      by: ['type'],
      where: { walletId: wallet.id },
      _sum: { amount: true },
      _count: { id: true },
    });

    return { wallet, transactionsByType: txByType };
  }

  async getEscrowSummary(): Promise<unknown> {
    const byStatus = await prisma.escrow.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum: { amount: true },
    });
    return { byStatus };
  }

  async getSubscriptionSummary(): Promise<unknown> {
    const byPlan = await prisma.subscription.groupBy({
      by: ['plan', 'status'],
      _count: { id: true },
    });
    return { byPlan };
  }

  async getPayoutSummary(): Promise<unknown> {
    const byStatus = await prisma.payout.groupBy({
      by: ['status'],
      _count: { id: true },
      _sum: { amount: true },
    });
    return { byStatus };
  }
}
