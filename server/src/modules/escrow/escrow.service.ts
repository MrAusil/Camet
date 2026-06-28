import { prisma } from '../../common/database/index.js';
import { TransactionHelper } from '../../common/database/index.js';
import { EscrowRepository } from './escrow.repository.js';
import { canTransition, validateActorForTransition } from './escrow.state-machine.js';
import { WalletService } from '../wallets/wallet.service.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { logger } from '../../common/logging/index.js';
import { paymentConfig } from '../../common/config/index.js';
import type { Prisma, EscrowStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export class EscrowService {
  private repo = new EscrowRepository();
  private walletService = new WalletService();

  async create(orderId: number, buyerId: number, sellerId: number, amount: number): Promise<unknown> {
    const existing = await this.repo.findByOrderId(orderId);
    if (existing) throw new BadRequestError('Escrow already exists for this order');

    const commissionRate = paymentConfig.commission.defaultRate;
    const platformFee = Math.round(amount * commissionRate * 100) / 100;
    const sellerAmount = Math.round((amount - platformFee) * 100) / 100;

    return TransactionHelper.execute(async (tx) => {
      const escrow = await tx.escrow.create({
        data: {
          orderId, buyerId, sellerId,
          amount: new Decimal(amount),
          platformFee: new Decimal(platformFee),
          sellerAmount: new Decimal(sellerAmount),
          currency: paymentConfig.currency,
          status: 'escrow_pending',
          expiresAt: new Date(Date.now() + paymentConfig.escrow.expiryDays * 24 * 60 * 60 * 1000),
        },
      });

      await tx.escrowEvent.create({
        data: {
          escrowId: escrow.id,
          fromStatus: 'escrow_pending',
          toStatus: 'escrow_pending',
          amount: new Decimal(amount),
          note: 'Escrow created',
        },
      });

      eventBus.emit(EventTypes.ESCROW_CREATED as EventType, {
        escrowId: escrow.id, orderId, buyerId, sellerId, amount,
      });

      return escrow;
    });
  }

  async fund(escrowId: number, actorId: number): Promise<unknown> {
    const escrow = await this.repo.findById(escrowId);
    if (!escrow) throw new NotFoundError('Escrow');

    this.validateTransition(escrow.status, 'funded', actorId, escrow);

    return TransactionHelper.execute(async (tx) => {
      // Debit buyer's wallet
      await this.walletService.debit(escrow.buyerId, Number(escrow.amount), 'escrow_hold', {
        referenceType: 'escrow', referenceId: escrow.id,
        description: `Escrow funded for order #${escrow.orderId}`,
        idempotencyKey: `escrow_fund_${escrow.id}`,
      });

      const updated = await tx.escrow.update({
        where: { id: escrowId },
        data: { status: 'funded', fundedAt: new Date() },
      });

      await tx.escrowEvent.create({
        data: {
          escrowId, fromStatus: escrow.status, toStatus: 'funded',
          amount: escrow.amount, actorId, note: 'Escrow funded by buyer',
        },
      });

      eventBus.emit(EventTypes.ESCROW_FUNDED as EventType, { escrowId, orderId: escrow.orderId });
      return updated;
    });
  }

  async lock(escrowId: number): Promise<unknown> {
    const escrow = await this.repo.findById(escrowId);
    if (!escrow) throw new NotFoundError('Escrow');

    if (!canTransition(escrow.status, 'locked')) {
      throw new BadRequestError(`Cannot lock escrow in status '${escrow.status}'`);
    }

    return TransactionHelper.execute(async (tx) => {
      const updated = await tx.escrow.update({
        where: { id: escrowId },
        data: { status: 'locked' },
      });

      await tx.escrowEvent.create({
        data: {
          escrowId, fromStatus: escrow.status, toStatus: 'locked',
          note: 'Escrow locked — order active',
        },
      });

      eventBus.emit(EventTypes.ESCROW_LOCKED as EventType, { escrowId });
      return updated;
    });
  }

  async release(escrowId: number, actorId: number, releaseType: string = 'full', releaseAmount?: number): Promise<unknown> {
    const escrow = await this.repo.findById(escrowId);
    if (!escrow) throw new NotFoundError('Escrow');

    const targetStatus = releaseType === 'partial' ? 'partially_released' : 'released';
    this.validateTransition(escrow.status, targetStatus, actorId, escrow);

    const amountToRelease = releaseType === 'partial' && releaseAmount
      ? releaseAmount
      : Number(escrow.sellerAmount) - Number(escrow.releasedAmount);

    if (amountToRelease <= 0) throw new BadRequestError('No funds to release');

    return TransactionHelper.execute(async (tx) => {
      // Credit seller's wallet
      await this.walletService.credit(escrow.sellerId, amountToRelease, 'escrow_release', {
        referenceType: 'escrow', referenceId: escrow.id,
        description: `Escrow release for order #${escrow.orderId}`,
        idempotencyKey: `escrow_release_${escrow.id}_${Date.now()}`,
      });

      const newReleasedAmount = Number(escrow.releasedAmount) + amountToRelease;
      const isFullyReleased = newReleasedAmount >= Number(escrow.sellerAmount);
      const finalStatus = isFullyReleased ? 'released' : 'partially_released';

      const updated = await tx.escrow.update({
        where: { id: escrowId },
        data: {
          status: finalStatus as EscrowStatus,
          releaseType: releaseType as Prisma.EnumEscrowReleaseTypeFilter extends never ? never : 'full',
          releasedAmount: { increment: new Decimal(amountToRelease) },
          releasedAt: isFullyReleased ? new Date() : undefined,
        } as Prisma.EscrowUncheckedUpdateInput,
      });

      await tx.escrowEvent.create({
        data: {
          escrowId, fromStatus: escrow.status, toStatus: finalStatus as EscrowStatus,
          amount: new Decimal(amountToRelease), actorId,
          note: `${releaseType} release: ₹${amountToRelease}`,
        },
      });

      // Create commission record on full release
      if (isFullyReleased) {
        await tx.commissionRecord.create({
          data: {
            orderId: escrow.orderId,
            escrowId: escrow.id,
            rate: new Decimal(paymentConfig.commission.defaultRate),
            sourceAmount: escrow.amount,
            commissionAmount: escrow.platformFee,
          },
        });
      }

      const eventType = isFullyReleased ? EventTypes.ESCROW_RELEASED : EventTypes.ESCROW_PARTIALLY_RELEASED;
      eventBus.emit(eventType as EventType, {
        escrowId, orderId: escrow.orderId, amount: amountToRelease,
      });

      return updated;
    });
  }

  async refund(escrowId: number, actorId: number): Promise<unknown> {
    const escrow = await this.repo.findById(escrowId);
    if (!escrow) throw new NotFoundError('Escrow');

    this.validateTransition(escrow.status, 'escrow_refunded', actorId, escrow);

    const refundAmount = Number(escrow.amount) - Number(escrow.releasedAmount);
    if (refundAmount <= 0) throw new BadRequestError('No funds to refund');

    return TransactionHelper.execute(async (tx) => {
      // Credit buyer's wallet
      await this.walletService.credit(escrow.buyerId, refundAmount, 'refund', {
        referenceType: 'escrow', referenceId: escrow.id,
        description: `Escrow refund for order #${escrow.orderId}`,
        idempotencyKey: `escrow_refund_${escrow.id}`,
      });

      const updated = await tx.escrow.update({
        where: { id: escrowId },
        data: { status: 'escrow_refunded' },
      });

      await tx.escrowEvent.create({
        data: {
          escrowId, fromStatus: escrow.status, toStatus: 'escrow_refunded',
          amount: new Decimal(refundAmount), actorId, note: 'Escrow refunded to buyer',
        },
      });

      eventBus.emit(EventTypes.ESCROW_REFUNDED as EventType, {
        escrowId, orderId: escrow.orderId, refundAmount,
      });

      return updated;
    });
  }

  async getByOrder(orderId: number): Promise<unknown> {
    const escrow = await this.repo.findByOrderId(orderId);
    if (!escrow) throw new NotFoundError('Escrow');
    const events = await this.repo.getEvents(escrow.id);
    return { ...escrow, events };
  }

  async getHistory(escrowId: number): Promise<unknown[]> {
    return this.repo.getEvents(escrowId);
  }

  private validateTransition(
    currentStatus: string,
    targetStatus: string,
    actorId: number,
    escrow: { buyerId: number; sellerId: number },
  ): void {
    if (!canTransition(currentStatus, targetStatus)) {
      throw new BadRequestError(`Cannot transition from '${currentStatus}' to '${targetStatus}'`);
    }

    // Determine actor role
    let role: 'buyer' | 'seller' | 'admin' | 'system' = 'system';
    if (actorId === escrow.buyerId) role = 'buyer';
    else if (actorId === escrow.sellerId) role = 'seller';

    if (!validateActorForTransition(currentStatus, targetStatus, role)) {
      throw new ForbiddenError(`Actor role '${role}' cannot perform this transition`);
    }
  }
}
