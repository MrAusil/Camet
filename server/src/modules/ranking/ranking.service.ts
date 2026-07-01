import { PrismaService } from '../../common/database/index.js';
import { logger } from '../../common/logging/index.js';
import type { RankingEntityType } from '@prisma/client';

interface RankingWeights {
  avg_rating: number;
  total_reviews: number;
  orders_count: number;
  completion_rate: number;
  recency: number;
  campus_relevance: number;
  boost_multiplier: number;
  profile_completeness: number;
}

const DEFAULT_WEIGHTS: RankingWeights = {
  avg_rating: 0.30,
  total_reviews: 0.15,
  orders_count: 0.15,
  completion_rate: 0.15,
  recency: 0.10,
  campus_relevance: 0.10,
  boost_multiplier: 0.05,
  profile_completeness: 0.00,
};

export interface RankingScoreBreakdown {
  avg_rating: number;
  total_reviews: number;
  orders_count: number;
  completion_rate: number;
  recency: number;
  campus_relevance: number;
  boost_multiplier: number;
  profile_completeness: number;
  total: number;
}

export class RankingService {
  private db = PrismaService.getInstance().getClient();

  private async getWeights(entityType: RankingEntityType): Promise<RankingWeights> {
    const config = await this.db.rankingConfig.findFirst({
      where: { entityType, isActive: true },
    });

    if (!config?.weights) return DEFAULT_WEIGHTS;
    return config.weights as unknown as RankingWeights;
  }

  // ─── Service Ranking ───────────────────────────────────────────────────────

  async computeServiceScore(
    serviceId: number,
    campusId?: number,
  ): Promise<RankingScoreBreakdown> {
    const weights = await this.getWeights('service');

    const service = await this.db.service.findUnique({
      where: { id: serviceId },
      select: {
        avgRating: true,
        totalReviews: true,
        ordersCount: true,
        completedOrders: true,
        publishedAt: true,
        freelancer: {
          select: {
            profile: { select: { collegeId: true } },
            boosts: {
              where: { status: 'active', type: 'service' },
              select: { multiplier: true },
            },
          },
        },
      },
    });

    if (!service) throw new Error(`Service ${serviceId} not found`);

    // Normalize scores to 0–100
    const avgRating = (Number(service.avgRating ?? 0) / 5) * 100;
    const totalReviews = Math.min(service.totalReviews * 2, 100);
    const ordersCount = Math.min(service.ordersCount * 1.5, 100);
    const completionRate = service.ordersCount > 0
      ? (service.completedOrders / service.ordersCount) * 100
      : 0;

    const ageMs = service.publishedAt
      ? Date.now() - new Date(service.publishedAt).getTime()
      : Infinity;
    const ageDays = ageMs / (24 * 3600 * 1000);
    const recency = Math.max(0, 100 - ageDays * 0.5);

    const freelancerCampusId = (service.freelancer as { profile?: { collegeId?: number } })?.profile?.collegeId;
    const campusRelevance = campusId && freelancerCampusId === campusId ? 100 : 0;

    const boostMultiplier = (service.freelancer as { boosts?: Array<{ multiplier: number }> })?.boosts?.[0]?.multiplier ?? 1.0;
    const boostScore = boostMultiplier > 1 ? Math.min((boostMultiplier - 1) * 200, 100) : 0;

    const breakdown: RankingScoreBreakdown = {
      avg_rating: avgRating * weights.avg_rating,
      total_reviews: totalReviews * weights.total_reviews,
      orders_count: ordersCount * weights.orders_count,
      completion_rate: completionRate * weights.completion_rate,
      recency: recency * weights.recency,
      campus_relevance: campusRelevance * weights.campus_relevance,
      boost_multiplier: boostScore * weights.boost_multiplier,
      profile_completeness: 0,
      total: 0,
    };

    breakdown.total = Object.values(breakdown).reduce((sum, v) => sum + v, 0);
    return breakdown;
  }

  // ─── Recompute & Persist ──────────────────────────────────────────────────

  async recomputeService(serviceId: number, campusId?: number): Promise<void> {
    const breakdown = await this.computeServiceScore(serviceId, campusId);

    const boostMultiplier = await this.db.boost.findFirst({
      where: { type: 'service', status: 'active' },
      select: { multiplier: true },
    });

    await this.db.rankingScore.upsert({
      where: { entityType_entityId: { entityType: 'service', entityId: serviceId } },
      create: {
        entityType: 'service',
        entityId: serviceId,
        score: breakdown.total,
        scoreBreakdown: breakdown as never,
        boostMultiplier: boostMultiplier?.multiplier ?? 1.0,
        campusId,
      },
      update: {
        score: breakdown.total,
        scoreBreakdown: breakdown as never,
        boostMultiplier: boostMultiplier?.multiplier ?? 1.0,
        campusId,
        computedAt: new Date(),
      },
    });
  }

  async recomputeAllServices(campusId?: number): Promise<{ processed: number; errors: number }> {
    const where = campusId
      ? { freelancer: { profile: { collegeId: campusId } } }
      : {};

    const services = await this.db.service.findMany({
      where: { status: 'published', ...where },
      select: { id: true, freelancer: { select: { profile: { select: { collegeId: true } } } } },
    });

    let processed = 0;
    let errors = 0;

    for (const service of services) {
      try {
        const svc = service as { id: number; freelancer?: { profile?: { collegeId?: number } } };
        await this.recomputeService(service.id, svc.freelancer?.profile?.collegeId ?? undefined);
        processed++;
      } catch {
        errors++;
      }
    }

    logger.info(`Ranking recomputed: ${processed} services, ${errors} errors`);
    return { processed, errors };
  }

  // ─── Get Rankings ─────────────────────────────────────────────────────────

  async getTopRanked(
    entityType: RankingEntityType,
    campusId?: number,
    limit: number = 20,
  ): Promise<Array<{ entityId: number; score: number; rank: number }>> {
    const scores = await this.db.rankingScore.findMany({
      where: {
        entityType,
        ...(campusId ? { campusId } : {}),
      },
      orderBy: { score: 'desc' },
      take: limit,
      select: { entityId: true, score: true },
    });

    return scores.map((s, index) => ({
      entityId: s.entityId,
      score: s.score,
      rank: index + 1,
    }));
  }

  async getEntityRank(entityType: RankingEntityType, entityId: number): Promise<{
    entityId: number;
    score: number;
    rank: number;
    breakdown: Record<string, number>;
  } | null> {
    const score = await this.db.rankingScore.findUnique({
      where: { entityType_entityId: { entityType, entityId } },
    });

    if (!score) return null;

    const rank = await this.db.rankingScore.count({
      where: { entityType, score: { gt: score.score } },
    });

    return {
      entityId: score.entityId,
      score: score.score,
      rank: rank + 1,
      breakdown: score.scoreBreakdown as Record<string, number>,
    };
  }

  // ─── Config Management ────────────────────────────────────────────────────

  async getRankingConfigs(): Promise<unknown[]> {
    return this.db.rankingConfig.findMany({ orderBy: { entityType: 'asc' } });
  }

  async upsertRankingConfig(
    entityType: RankingEntityType,
    name: string,
    weights: Partial<RankingWeights>,
    description?: string,
  ): Promise<void> {
    // Deactivate existing
    await this.db.rankingConfig.updateMany({
      where: { entityType, isActive: true },
      data: { isActive: false },
    });

    await this.db.rankingConfig.create({
      data: {
        entityType,
        name,
        weights: weights as never,
        description,
        isActive: true,
      },
    });

    logger.info(`Ranking config updated: ${entityType}`);
  }
}
