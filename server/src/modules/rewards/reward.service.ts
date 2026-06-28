import { prisma } from '../../common/database/index.js';
import { WalletService } from '../wallets/wallet.service.js';
import type { Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class RewardService {
  private walletService = new WalletService();

  async issue(userId: number, input: {
    type: string; amount: number; source: string; metadata?: Record<string, unknown>;
  }): Promise<unknown> {
    const walletTx = await this.walletService.credit(userId, input.amount, 'bonus', {
      referenceType: 'reward', description: `Reward: ${input.source}`,
      metadata: input.metadata,
      idempotencyKey: `reward_${userId}_${input.source}_${Date.now()}`,
    });

    return prisma.rewardLedger.create({
      data: {
        userId, type: input.type, amount: new Decimal(input.amount),
        source: input.source, walletTransactionId: walletTx.id,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  async getByUser(userId: number, type?: string): Promise<unknown[]> {
    const where: Prisma.RewardLedgerWhereInput = { userId };
    if (type) where.type = type;
    return prisma.rewardLedger.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async getTotalRewards(userId: number): Promise<string> {
    const result = await prisma.rewardLedger.aggregate({
      where: { userId }, _sum: { amount: true },
    });
    return result._sum.amount?.toString() ?? '0';
  }
}
