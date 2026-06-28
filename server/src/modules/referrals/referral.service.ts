import { prisma } from '../../common/database/index.js';
import { WalletService } from '../wallets/wallet.service.js';
import { NotFoundError, BadRequestError, ConflictError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { paymentConfig } from '../../common/config/index.js';
import { randomBytes } from 'node:crypto';
import type { Prisma, ReferralStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class ReferralService {
  private walletService = new WalletService();

  async generateCode(userId: number): Promise<unknown> {
    const existing = await prisma.referral.findFirst({
      where: { referrerId: userId, status: 'referral_pending' },
    });
    if (existing) return existing;

    const code = randomBytes(paymentConfig.referral.codeLength / 2).toString('hex').toUpperCase();
    const referral = await prisma.referral.create({
      data: {
        referrerId: userId, code, status: 'referral_pending',
        rewardType: paymentConfig.referral.defaultRewardType,
        rewardAmount: new Decimal(paymentConfig.referral.defaultRewardAmount),
        expiresAt: new Date(Date.now() + paymentConfig.referral.expiryDays * 24 * 60 * 60 * 1000),
      },
    });

    eventBus.emit(EventTypes.REFERRAL_CREATED as EventType, { referralId: referral.id, userId });
    return referral;
  }

  async trackClick(code: string): Promise<void> {
    const referral = await prisma.referral.findUnique({ where: { code } });
    if (!referral) return;
    await prisma.referral.update({ where: { code }, data: { clicks: { increment: 1 } } });
    eventBus.emit(EventTypes.REFERRAL_CLICKED as EventType, { code });
  }

  async registerReferral(code: string, referredUserId: number): Promise<unknown> {
    const referral = await prisma.referral.findUnique({ where: { code } });
    if (!referral) throw new NotFoundError('Referral code');
    if (referral.referrerId === referredUserId) throw new BadRequestError('Cannot use your own referral code');
    if (referral.referredUserId) throw new ConflictError('Referral code already used');
    if (referral.expiresAt && referral.expiresAt < new Date()) throw new BadRequestError('Referral code expired');

    const updated = await prisma.referral.update({
      where: { code },
      data: { referredUserId, status: 'registered' },
    });

    eventBus.emit(EventTypes.REFERRAL_REGISTERED as EventType, { referralId: referral.id, referredUserId });
    return updated;
  }

  async convert(referralId: number): Promise<unknown> {
    const referral = await prisma.referral.findFirst({ where: { id: referralId } });
    if (!referral) throw new NotFoundError('Referral');
    if (referral.status !== 'registered') throw new BadRequestError('Referral not in registered state');

    const updated = await prisma.referral.update({
      where: { id: referralId },
      data: { status: 'converted', convertedAt: new Date() },
    });

    eventBus.emit(EventTypes.REFERRAL_CONVERTED as EventType, { referralId });

    // Issue reward
    if (referral.rewardAmount && Number(referral.rewardAmount) > 0) {
      await this.issueReward(referralId, referral.referrerId, Number(referral.rewardAmount));
    }

    return updated;
  }

  private async issueReward(referralId: number, recipientId: number, amount: number): Promise<void> {
    const walletTx = await this.walletService.credit(recipientId, amount, 'referral_reward', {
      referenceType: 'referral', referenceId: referralId,
      description: `Referral reward`,
      idempotencyKey: `referral_reward_${referralId}`,
    });

    await prisma.referralReward.create({
      data: {
        referralId, recipientId, type: 'wallet_credit',
        amount: new Decimal(amount), walletTransactionId: walletTx.id,
      },
    });

    await prisma.referral.update({
      where: { id: referralId },
      data: { status: 'rewarded' },
    });

    eventBus.emit(EventTypes.REFERRAL_REWARDED as EventType, { referralId, recipientId, amount });
  }

  async getMyReferrals(userId: number): Promise<unknown> {
    const referrals = await prisma.referral.findMany({
      where: { referrerId: userId },
      include: { rewards: true },
      orderBy: { createdAt: 'desc' },
    });
    const stats = {
      total: referrals.length,
      clicks: referrals.reduce((s, r) => s + r.clicks, 0),
      registrations: referrals.filter(r => r.referredUserId).length,
      conversions: referrals.filter(r => ['converted', 'rewarded'].includes(r.status)).length,
      totalRewards: referrals.flatMap(r => r.rewards).reduce((s, rw) => s + Number(rw.amount), 0),
    };
    return { referrals, stats };
  }
}
