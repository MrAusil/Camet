import { prisma } from '../../common/database/index.js';
import { TransactionHelper } from '../../common/database/index.js';
import { WalletService } from '../wallets/wallet.service.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { paymentConfig } from '../../common/config/index.js';
import type { Prisma, PayoutStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class PayoutService {
  private walletService = new WalletService();

  async request(userId: number, input: {
    method: string; amount: number; bankDetails?: Record<string, unknown>;
  }): Promise<unknown> {
    if (input.amount < paymentConfig.payout.minimumAmount) {
      throw new BadRequestError(`Minimum payout amount is ₹${paymentConfig.payout.minimumAmount}`);
    }

    const wallet = await this.walletService.getOrCreateWallet(userId);
    if (Number(wallet.availableBalance) < input.amount) {
      throw new BadRequestError('Insufficient wallet balance');
    }

    // Hold funds during payout processing
    await this.walletService.holdFunds(userId, input.amount, {
      referenceType: 'payout', description: 'Funds held for withdrawal',
      idempotencyKey: `payout_hold_${userId}_${Date.now()}`,
    });

    const payout = await prisma.payout.create({
      data: {
        userId,
        method: input.method as Prisma.EnumPayoutMethodFilter extends never ? never : 'bank_account',
        amount: new Decimal(input.amount),
        currency: paymentConfig.currency,
        status: 'payout_pending',
        bankDetails: (input.bankDetails ?? {}) as Prisma.InputJsonValue,
      } as Prisma.PayoutUncheckedCreateInput,
    });

    eventBus.emit(EventTypes.PAYOUT_REQUESTED as EventType, {
      payoutId: payout.id, userId, amount: input.amount,
    });

    return payout;
  }

  async approve(payoutId: number, adminId: number): Promise<unknown> {
    const payout = await prisma.payout.findFirst({ where: { id: payoutId } });
    if (!payout) throw new NotFoundError('Payout');
    if (payout.status !== 'payout_pending') throw new BadRequestError('Payout is not pending');

    const updated = await prisma.payout.update({
      where: { id: payoutId },
      data: { status: 'approved', approvedBy: adminId, approvedAt: new Date() },
    });

    eventBus.emit(EventTypes.PAYOUT_APPROVED as EventType, { payoutId, adminId });
    return updated;
  }

  async process(payoutId: number): Promise<unknown> {
    const payout = await prisma.payout.findFirst({ where: { id: payoutId } });
    if (!payout) throw new NotFoundError('Payout');
    if (payout.status !== 'approved') throw new BadRequestError('Payout is not approved');

    const updated = await prisma.payout.update({
      where: { id: payoutId },
      data: { status: 'processing', processedAt: new Date() },
    });

    eventBus.emit(EventTypes.PAYOUT_PROCESSING as EventType, { payoutId });
    return updated;
  }

  async complete(payoutId: number, providerRef?: string): Promise<unknown> {
    const payout = await prisma.payout.findFirst({ where: { id: payoutId } });
    if (!payout) throw new NotFoundError('Payout');
    if (payout.status !== 'processing') throw new BadRequestError('Payout is not processing');

    // Deduct from locked balance permanently
    await this.walletService.debit(payout.userId, Number(payout.amount), 'withdrawal', {
      referenceType: 'payout', referenceId: payoutId,
      description: 'Payout completed',
      idempotencyKey: `payout_complete_${payoutId}`,
    });

    const updated = await prisma.payout.update({
      where: { id: payoutId },
      data: { status: 'payout_completed', completedAt: new Date(), providerRef },
    });

    eventBus.emit(EventTypes.PAYOUT_COMPLETED as EventType, { payoutId });
    return updated;
  }

  async reject(payoutId: number, adminId: number, reason: string): Promise<unknown> {
    const payout = await prisma.payout.findFirst({ where: { id: payoutId } });
    if (!payout) throw new NotFoundError('Payout');

    // Release held funds back
    await this.walletService.releaseFunds(payout.userId, Number(payout.amount), {
      referenceType: 'payout', referenceId: payoutId,
      description: 'Payout rejected — funds returned',
      idempotencyKey: `payout_reject_${payoutId}`,
    });

    const updated = await prisma.payout.update({
      where: { id: payoutId },
      data: { status: 'rejected', failureReason: reason },
    });

    eventBus.emit(EventTypes.PAYOUT_REJECTED as EventType, { payoutId, reason });
    return updated;
  }

  async getByUser(userId: number, status?: string): Promise<unknown[]> {
    const where: Prisma.PayoutWhereInput = { userId };
    if (status) where.status = status as PayoutStatus;
    return prisma.payout.findMany({ where, orderBy: { requestedAt: 'desc' } });
  }

  async listPending(): Promise<unknown[]> {
    return prisma.payout.findMany({
      where: { status: 'payout_pending' },
      orderBy: { requestedAt: 'asc' },
      include: { user: { select: { uuid: true, email: true, profile: { select: { displayName: true } } } } },
    });
  }
}
