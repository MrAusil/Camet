import { prisma } from '../../common/database/index.js';
import { WalletService } from '../wallets/wallet.service.js';
import { NotFoundError, BadRequestError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { paymentConfig } from '../../common/config/index.js';
import type { Prisma, BoostStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class BoostService {
  private walletService = new WalletService();

  async create(userId: number, input: {
    targetId: number; targetType: string; duration: number; budget: number;
  }): Promise<unknown> {
    if (input.budget < paymentConfig.boost.minBudget) throw new BadRequestError(`Minimum budget is ₹${paymentConfig.boost.minBudget}`);
    if (input.budget > paymentConfig.boost.maxBudget) throw new BadRequestError(`Maximum budget is ₹${paymentConfig.boost.maxBudget}`);
    if (input.duration < paymentConfig.boost.minDurationHours) throw new BadRequestError(`Minimum duration is ${paymentConfig.boost.minDurationHours}h`);
    if (input.duration > paymentConfig.boost.maxDurationHours) throw new BadRequestError(`Maximum duration is ${paymentConfig.boost.maxDurationHours}h`);

    await this.walletService.debit(userId, input.budget, 'boost_purchase', {
      description: `Boost: ${input.targetType} #${input.targetId}`,
      idempotencyKey: `boost_${userId}_${input.targetId}_${Date.now()}`,
    });

    const boost = await prisma.boost.create({
      data: {
        userId, targetId: input.targetId,
        targetType: input.targetType as Prisma.EnumBoostTargetTypeFilter extends never ? never : 'gig',
        duration: input.duration,
        budget: new Decimal(input.budget),
        currency: paymentConfig.currency,
        status: 'boost_pending',
      } as Prisma.BoostUncheckedCreateInput,
    });

    eventBus.emit(EventTypes.BOOST_CREATED as EventType, { boostId: boost.id, userId });
    return boost;
  }

  async activate(boostId: number): Promise<unknown> {
    const boost = await prisma.boost.findFirst({ where: { id: boostId } });
    if (!boost) throw new NotFoundError('Boost');
    if (boost.status !== 'boost_pending') throw new BadRequestError('Boost is not pending');

    const updated = await prisma.boost.update({
      where: { id: boostId },
      data: {
        status: 'boost_active',
        startedAt: new Date(),
        endsAt: new Date(Date.now() + boost.duration * 60 * 60 * 1000),
      },
    });

    eventBus.emit(EventTypes.BOOST_ACTIVATED as EventType, { boostId });
    return updated;
  }

  async pause(boostId: number, userId: number): Promise<unknown> {
    const boost = await prisma.boost.findFirst({ where: { id: boostId, userId } });
    if (!boost) throw new NotFoundError('Boost');
    if (boost.status !== 'boost_active') throw new BadRequestError('Boost is not active');

    return prisma.boost.update({ where: { id: boostId }, data: { status: 'boost_paused' } });
  }

  async complete(boostId: number): Promise<unknown> {
    return prisma.boost.update({
      where: { id: boostId },
      data: { status: 'boost_completed' },
    });
  }

  async trackImpression(boostId: number): Promise<void> {
    await prisma.boost.update({
      where: { id: boostId },
      data: { impressions: { increment: 1 } },
    });
  }

  async trackClick(boostId: number): Promise<void> {
    await prisma.boost.update({
      where: { id: boostId },
      data: { clicks: { increment: 1 } },
    });
  }

  async trackPurchase(boostId: number): Promise<void> {
    await prisma.boost.update({
      where: { id: boostId },
      data: { purchases: { increment: 1 } },
    });
  }

  async getByUser(userId: number, status?: string): Promise<unknown[]> {
    const where: Prisma.BoostWhereInput = { userId };
    if (status) where.status = status as BoostStatus;
    return prisma.boost.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async getActiveBoosts(targetType?: string): Promise<unknown[]> {
    const where: Prisma.BoostWhereInput = {
      status: 'boost_active',
      endsAt: { gt: new Date() },
    };
    if (targetType) where.targetType = targetType as Prisma.EnumBoostTargetTypeFilter extends never ? never : 'gig';
    return prisma.boost.findMany({ where, orderBy: { budget: 'desc' } });
  }

  async getAnalytics(boostId: number, userId: number): Promise<unknown> {
    const boost = await prisma.boost.findFirst({ where: { id: boostId, userId } });
    if (!boost) throw new NotFoundError('Boost');
    const ctr = boost.impressions > 0 ? (boost.clicks / boost.impressions * 100) : 0;
    const conversionRate = boost.clicks > 0 ? (boost.purchases / boost.clicks * 100) : 0;
    return {
      ...boost,
      ctr: Math.round(ctr * 100) / 100,
      conversionRate: Math.round(conversionRate * 100) / 100,
      costPerClick: boost.clicks > 0 ? Math.round(Number(boost.spent) / boost.clicks * 100) / 100 : 0,
    };
  }
}
