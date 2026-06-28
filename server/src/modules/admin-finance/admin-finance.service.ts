import { prisma } from '../../common/database/index.js';
import { WalletService } from '../wallets/wallet.service.js';
import { EscrowService } from '../escrow/escrow.service.js';
import { RewardService } from '../rewards/reward.service.js';
import { NotFoundError, BadRequestError } from '../../common/errors/index.js';
import { logger } from '../../common/logging/index.js';
import type { Prisma } from '@prisma/client';

export class AdminFinanceService {
  private walletService = new WalletService();
  private escrowService = new EscrowService();
  private rewardService = new RewardService();

  async manualWalletAdjustment(adminId: number, userId: number, amount: number, reason: string): Promise<unknown> {
    const result = amount > 0
      ? await this.walletService.credit(userId, Math.abs(amount), 'adjustment', {
          description: `Admin adjustment: ${reason}`,
          metadata: { adminId, reason },
          idempotencyKey: `admin_adj_${userId}_${Date.now()}`,
        })
      : await this.walletService.debit(userId, Math.abs(amount), 'adjustment', {
          description: `Admin adjustment: ${reason}`,
          metadata: { adminId, reason },
          idempotencyKey: `admin_adj_${userId}_${Date.now()}`,
        });

    await this.logAudit(adminId, 'wallet_adjustment', 'wallet', userId, null, { amount, reason });

    return result;
  }

  async manualEscrowRelease(adminId: number, escrowId: number): Promise<unknown> {
    const result = await this.escrowService.release(escrowId, adminId, 'manual');
    await this.logAudit(adminId, 'manual_escrow_release', 'escrow', escrowId, null, null);
    return result;
  }

  async manualEscrowRefund(adminId: number, escrowId: number): Promise<unknown> {
    const result = await this.escrowService.refund(escrowId, adminId);
    await this.logAudit(adminId, 'manual_escrow_refund', 'escrow', escrowId, null, null);
    return result;
  }

  async grantReward(adminId: number, userId: number, amount: number, source: string): Promise<unknown> {
    const result = await this.rewardService.issue(userId, {
      type: 'manual', amount, source: `admin_grant: ${source}`,
      metadata: { grantedBy: adminId },
    });
    await this.logAudit(adminId, 'grant_reward', 'reward', userId, null, { amount, source });
    return result;
  }

  async updateSubscription(adminId: number, userId: number, plan: string, status: string): Promise<unknown> {
    const sub = await prisma.subscription.findUnique({ where: { userId } });
    const previousState = sub ? { plan: sub.plan, status: sub.status } : null;

    const updated = await prisma.subscription.upsert({
      where: { userId },
      create: {
        userId,
        plan: plan as Prisma.EnumSubscriptionPlanFilter extends never ? never : 'free',
        status: status as Prisma.EnumSubscriptionStatusFilter extends never ? never : 'sub_active',
      } as Prisma.SubscriptionUncheckedCreateInput,
      update: {
        plan: plan as Prisma.EnumSubscriptionPlanFilter extends never ? never : 'free',
        status: status as Prisma.EnumSubscriptionStatusFilter extends never ? never : 'sub_active',
      } as Prisma.SubscriptionUncheckedUpdateInput,
    });

    await this.logAudit(adminId, 'update_subscription', 'subscription', userId, previousState, { plan, status });
    return updated;
  }

  async getAuditLog(options: { limit?: number; offset?: number; actorId?: number; action?: string }): Promise<unknown> {
    const where: Prisma.FinancialAuditLogWhereInput = {};
    if (options.actorId) where.actorId = options.actorId;
    if (options.action) where.action = options.action;

    const [data, total] = await Promise.all([
      prisma.financialAuditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: options.limit ?? 50,
        skip: options.offset ?? 0,
        include: { actor: { select: { uuid: true, email: true } } },
      }),
      prisma.financialAuditLog.count({ where }),
    ]);

    return { data, total };
  }

  private async logAudit(
    actorId: number, action: string, targetType: string, targetId: number,
    previousState: unknown, newState: unknown,
  ): Promise<void> {
    await prisma.financialAuditLog.create({
      data: {
        actorId, action, targetType, targetId,
        previousState: previousState as Prisma.InputJsonValue ?? undefined,
        newState: newState as Prisma.InputJsonValue ?? undefined,
      },
    });
  }
}
