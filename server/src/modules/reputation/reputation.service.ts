import { prisma } from '../../common/database/index.js';
import { logger } from '../../common/logging/index.js';

export class ReputationService {
  async recalculate(userId: number): Promise<void> {
    try {
      const [completedOrders, cancelledOrders, reviews, earnings] = await Promise.all([
        prisma.order.count({ where: { sellerId: userId, status: 'completed' } }),
        prisma.order.count({ where: { sellerId: userId, status: 'cancelled' } }),
        prisma.review.aggregate({ where: { revieweeId: userId }, _avg: { rating: true }, _count: { id: true } }),
        prisma.order.aggregate({ where: { sellerId: userId, status: 'completed' }, _sum: { price: true } }),
      ]);

      const totalOrders = completedOrders + cancelledOrders;
      const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;
      const avgRating = reviews._avg.rating ?? 0;
      const reviewCount = reviews._count.id;
      const totalEarnings = earnings._sum.price ?? 0;

      // Weighted reputation score (0–100)
      const score = Math.min(100, Math.round(
        (avgRating / 5 * 40) +                       // 40% rating
        (completionRate / 100 * 30) +                 // 30% completion
        (Math.min(completedOrders, 100) / 100 * 20) + // 20% volume (cap at 100)
        (Math.min(reviewCount, 50) / 50 * 10)          // 10% review volume
      ));

      await prisma.reputationScore.upsert({
        where: { userId },
        update: {
          ordersCompleted: completedOrders,
          avgRating: Math.round(avgRating * 100) / 100,
          completionRate: Math.round(completionRate * 100) / 100,
          reviewCount,
          totalEarnings,
          score,
        },
        create: {
          userId,
          ordersCompleted: completedOrders,
          avgRating: Math.round(avgRating * 100) / 100,
          completionRate: Math.round(completionRate * 100) / 100,
          reviewCount,
          totalEarnings,
          score,
        },
      });

      logger.debug(`Reputation recalculated for user ${userId}: score=${score}`);
    } catch (error) {
      logger.error('Failed to recalculate reputation', { userId, error: String(error) });
    }
  }

  async getScore(userId: number): Promise<unknown> {
    return prisma.reputationScore.findUnique({ where: { userId } });
  }
}
