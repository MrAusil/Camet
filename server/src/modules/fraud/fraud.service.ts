import { prisma } from '../../common/database/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import { paymentConfig } from '../../common/config/index.js';
import { logger } from '../../common/logging/index.js';
import type { Prisma, FraudEventType } from '@prisma/client';

export class FraudService {
  async detectMultipleAccounts(userId: number, email: string, ipAddress?: string): Promise<void> {
    // Check for accounts with similar patterns
    const count = await prisma.user.count({
      where: {
        OR: [
          { email: { contains: email.split('@')[0]?.slice(0, 5) ?? '' } },
        ],
        id: { not: userId },
      },
    });

    if (count >= 3) {
      await this.flagEvent(userId, 'multiple_accounts', 'medium', {
        similarAccounts: count, email, ipAddress,
      });
    }
  }

  async detectUnusualWithdrawal(userId: number, amount: number): Promise<void> {
    if (amount > paymentConfig.fraud.suspiciousAmountThreshold) {
      await this.flagEvent(userId, 'unusual_withdrawal', 'high', {
        amount, threshold: paymentConfig.fraud.suspiciousAmountThreshold,
      });
    }

    // Check withdrawal frequency
    const recentWithdrawals = await prisma.payout.count({
      where: {
        userId,
        requestedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    if (recentWithdrawals >= paymentConfig.fraud.maxWithdrawalsPerDay) {
      await this.flagEvent(userId, 'unusual_withdrawal', 'high', {
        withdrawalsToday: recentWithdrawals,
        limit: paymentConfig.fraud.maxWithdrawalsPerDay,
      });
    }
  }

  async detectRapidRefunds(userId: number): Promise<void> {
    const recentRefunds = await prisma.walletTransaction.count({
      where: {
        wallet: { userId },
        type: 'refund',
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    });

    if (recentRefunds >= paymentConfig.fraud.maxRefundsPerWeek) {
      await this.flagEvent(userId, 'rapid_refund', 'medium', {
        refundsThisWeek: recentRefunds,
        limit: paymentConfig.fraud.maxRefundsPerWeek,
      });
    }
  }

  async flagEvent(userId: number, eventType: FraudEventType, severity: string, details: Record<string, unknown>): Promise<unknown> {
    const riskScore = this.calculateRiskScore(eventType, severity);

    const event = await prisma.fraudEvent.create({
      data: {
        userId,
        eventType,
        severity,
        details: details as Prisma.InputJsonValue,
        riskScore,
      },
    });

    eventBus.emit(EventTypes.FRAUD_EVENT_DETECTED as EventType, {
      fraudEventId: event.id, userId, eventType, severity, riskScore,
    });

    logger.warn(`Fraud event detected: ${eventType}`, { userId, severity, riskScore });
    return event;
  }

  private calculateRiskScore(eventType: string, severity: string): number {
    const typeScores: Record<string, number> = {
      multiple_accounts: 30,
      unusual_withdrawal: 40,
      rapid_refund: 25,
      payment_abuse: 50,
      suspicious_referral: 20,
    };

    const severityMultiplier: Record<string, number> = {
      low: 0.5, medium: 1.0, high: 1.5, critical: 2.0,
    };

    const base = typeScores[eventType] ?? 20;
    const multiplier = severityMultiplier[severity] ?? 1.0;
    return Math.min(100, Math.round(base * multiplier));
  }

  async resolve(eventId: number): Promise<unknown> {
    const updated = await prisma.fraudEvent.update({
      where: { id: eventId },
      data: { resolved: true, resolvedAt: new Date() },
    });
    eventBus.emit(EventTypes.FRAUD_EVENT_RESOLVED as EventType, { fraudEventId: eventId });
    return updated;
  }

  async getUserRiskScore(userId: number): Promise<{ score: number; events: number; unresolved: number }> {
    const events = await prisma.fraudEvent.findMany({ where: { userId } });
    const unresolved = events.filter(e => !e.resolved);
    const score = Math.min(100, unresolved.reduce((s, e) => s + e.riskScore, 0));
    return { score, events: events.length, unresolved: unresolved.length };
  }

  async getUnresolved(): Promise<unknown[]> {
    return prisma.fraudEvent.findMany({
      where: { resolved: false },
      orderBy: [{ riskScore: 'desc' }, { createdAt: 'desc' }],
      include: { user: { select: { uuid: true, email: true } } },
    });
  }

  async getHighRiskUsers(): Promise<unknown[]> {
    const events = await prisma.fraudEvent.groupBy({
      by: ['userId'],
      where: { resolved: false },
      _sum: { riskScore: true },
      _count: { id: true },
      having: { riskScore: { _sum: { gte: paymentConfig.fraud.riskScoreThreshold } } },
      orderBy: { _sum: { riskScore: 'desc' } },
    });
    return events;
  }
}
