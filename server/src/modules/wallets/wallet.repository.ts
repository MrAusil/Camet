import { prisma } from '../../common/database/index.js';
import type { Prisma, Wallet, WalletTransaction } from '@prisma/client';

export class WalletRepository {
  async findByUserId(userId: number): Promise<Wallet | null> {
    return prisma.wallet.findUnique({ where: { userId } });
  }

  async create(data: Prisma.WalletCreateInput): Promise<Wallet> {
    return prisma.wallet.create({ data });
  }

  async getTransactions(walletId: number, options: {
    type?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ data: WalletTransaction[]; total: number }> {
    const where: Prisma.WalletTransactionWhereInput = { walletId };
    if (options.type) where.type = options.type as Prisma.EnumWalletTransactionTypeFilter;

    const [data, total] = await Promise.all([
      prisma.walletTransaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: options.limit ?? 50,
        skip: options.offset ?? 0,
      }),
      prisma.walletTransaction.count({ where }),
    ]);

    return { data, total };
  }

  async getTransactionByIdempotencyKey(key: string): Promise<WalletTransaction | null> {
    return prisma.walletTransaction.findUnique({ where: { idempotencyKey: key } });
  }
}
