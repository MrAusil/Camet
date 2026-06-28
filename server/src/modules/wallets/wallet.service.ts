import { prisma } from '../../common/database/index.js';
import { TransactionHelper } from '../../common/database/index.js';
import { WalletRepository } from './wallet.repository.js';
import { NotFoundError, BadRequestError, ConflictError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { logger } from '../../common/logging/index.js';
import type { Prisma, Wallet, WalletTransaction } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class WalletService {
  private repo = new WalletRepository();

  async getOrCreateWallet(userId: number): Promise<Wallet> {
    const existing = await this.repo.findByUserId(userId);
    if (existing) return existing;

    const wallet = await this.repo.create({
      user: { connect: { id: userId } },
      currency: 'INR',
    });

    eventBus.emit(EventTypes.WALLET_CREATED as EventType, { userId, walletId: wallet.id });
    return wallet;
  }

  async getBalance(userId: number): Promise<{
    available: string; pending: string; locked: string;
    totalEarnings: string; totalSpent: string; lifetimeVolume: string;
  }> {
    const wallet = await this.getOrCreateWallet(userId);
    return {
      available: wallet.availableBalance.toString(),
      pending: wallet.pendingBalance.toString(),
      locked: wallet.lockedBalance.toString(),
      totalEarnings: wallet.totalEarnings.toString(),
      totalSpent: wallet.totalSpent.toString(),
      lifetimeVolume: wallet.lifetimeVolume.toString(),
    };
  }

  async credit(userId: number, amount: number, type: string, options: {
    referenceType?: string; referenceId?: number; description?: string;
    metadata?: Record<string, unknown>; idempotencyKey?: string;
  } = {}): Promise<WalletTransaction> {
    if (amount <= 0) throw new BadRequestError('Amount must be positive');

    if (options.idempotencyKey) {
      const existing = await this.repo.getTransactionByIdempotencyKey(options.idempotencyKey);
      if (existing) return existing;
    }

    return TransactionHelper.execute(async (tx) => {
      const wallet = await tx.wallet.upsert({
        where: { userId },
        create: { userId, currency: 'INR' },
        update: {},
      });

      const decimalAmount = new Decimal(amount);

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availableBalance: { increment: decimalAmount },
          totalEarnings: { increment: decimalAmount },
          lifetimeVolume: { increment: decimalAmount },
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: decimalAmount,
          currency: wallet.currency,
          type: type as Prisma.EnumWalletTransactionTypeFilter extends never ? never : typeof type extends string ? 'deposit' : never,
          status: 'completed',
          referenceType: options.referenceType,
          referenceId: options.referenceId,
          description: options.description,
          metadata: (options.metadata ?? {}) as Prisma.InputJsonValue,
          idempotencyKey: options.idempotencyKey,
        } as Prisma.WalletTransactionUncheckedCreateInput,
      });

      eventBus.emit(EventTypes.WALLET_CREDITED as EventType, {
        userId, walletId: wallet.id, amount, type,
      });

      return transaction;
    });
  }

  async debit(userId: number, amount: number, type: string, options: {
    referenceType?: string; referenceId?: number; description?: string;
    metadata?: Record<string, unknown>; idempotencyKey?: string;
  } = {}): Promise<WalletTransaction> {
    if (amount <= 0) throw new BadRequestError('Amount must be positive');

    if (options.idempotencyKey) {
      const existing = await this.repo.getTransactionByIdempotencyKey(options.idempotencyKey);
      if (existing) return existing;
    }

    return TransactionHelper.execute(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundError('Wallet');

      const decimalAmount = new Decimal(amount);
      if (wallet.availableBalance.lessThan(decimalAmount)) {
        throw new BadRequestError('Insufficient balance');
      }

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availableBalance: { decrement: decimalAmount },
          totalSpent: { increment: decimalAmount },
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: decimalAmount,
          currency: wallet.currency,
          type: type as Prisma.EnumWalletTransactionTypeFilter extends never ? never : typeof type extends string ? 'withdrawal' : never,
          status: 'completed',
          referenceType: options.referenceType,
          referenceId: options.referenceId,
          description: options.description,
          metadata: (options.metadata ?? {}) as Prisma.InputJsonValue,
          idempotencyKey: options.idempotencyKey,
        } as Prisma.WalletTransactionUncheckedCreateInput,
      });

      eventBus.emit(EventTypes.WALLET_DEBITED as EventType, {
        userId, walletId: wallet.id, amount, type,
      });

      return transaction;
    });
  }

  async holdFunds(userId: number, amount: number, options: {
    referenceType?: string; referenceId?: number; description?: string;
    idempotencyKey?: string;
  } = {}): Promise<WalletTransaction> {
    if (amount <= 0) throw new BadRequestError('Amount must be positive');

    if (options.idempotencyKey) {
      const existing = await this.repo.getTransactionByIdempotencyKey(options.idempotencyKey);
      if (existing) return existing;
    }

    return TransactionHelper.execute(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundError('Wallet');

      const decimalAmount = new Decimal(amount);
      if (wallet.availableBalance.lessThan(decimalAmount)) {
        throw new BadRequestError('Insufficient balance for hold');
      }

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          availableBalance: { decrement: decimalAmount },
          lockedBalance: { increment: decimalAmount },
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: decimalAmount,
          currency: wallet.currency,
          type: 'escrow_hold',
          status: 'completed',
          referenceType: options.referenceType,
          referenceId: options.referenceId,
          description: options.description ?? 'Funds held in escrow',
          idempotencyKey: options.idempotencyKey,
        } as Prisma.WalletTransactionUncheckedCreateInput,
      });

      eventBus.emit(EventTypes.WALLET_HELD as EventType, {
        userId, walletId: wallet.id, amount,
      });

      return transaction;
    });
  }

  async releaseFunds(userId: number, amount: number, options: {
    referenceType?: string; referenceId?: number; description?: string;
    idempotencyKey?: string;
  } = {}): Promise<WalletTransaction> {
    if (amount <= 0) throw new BadRequestError('Amount must be positive');

    if (options.idempotencyKey) {
      const existing = await this.repo.getTransactionByIdempotencyKey(options.idempotencyKey);
      if (existing) return existing;
    }

    return TransactionHelper.execute(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });
      if (!wallet) throw new NotFoundError('Wallet');

      const decimalAmount = new Decimal(amount);
      if (wallet.lockedBalance.lessThan(decimalAmount)) {
        throw new BadRequestError('Insufficient locked balance');
      }

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          lockedBalance: { decrement: decimalAmount },
          availableBalance: { increment: decimalAmount },
        },
      });

      const transaction = await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: decimalAmount,
          currency: wallet.currency,
          type: 'escrow_release',
          status: 'completed',
          referenceType: options.referenceType,
          referenceId: options.referenceId,
          description: options.description ?? 'Funds released from escrow',
          idempotencyKey: options.idempotencyKey,
        } as Prisma.WalletTransactionUncheckedCreateInput,
      });

      eventBus.emit(EventTypes.WALLET_RELEASED as EventType, {
        userId, walletId: wallet.id, amount,
      });

      return transaction;
    });
  }

  async getTransactions(userId: number, options: {
    type?: string; limit?: number; offset?: number;
  } = {}): Promise<{ data: WalletTransaction[]; total: number }> {
    const wallet = await this.repo.findByUserId(userId);
    if (!wallet) return { data: [], total: 0 };
    return this.repo.getTransactions(wallet.id, options);
  }
}
