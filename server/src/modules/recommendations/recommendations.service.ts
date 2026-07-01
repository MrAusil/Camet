import { PrismaService } from '../../common/database/index.js';
import { RedisService } from '../../common/cache/index.js';
import { logger } from '../../common/logging/index.js';

export interface RecommendedItem {
  entityType: string;
  entityId: number;
  score: number;
  reason: string;
}

const CACHE_TTL = 1800; // 30 minutes

export class RecommendationsService {
  private db = PrismaService.getInstance().getClient();
  private redis = RedisService.getInstance();

  // ─── Signal Extraction ────────────────────────────────────────────────────

  private async extractUserSignals(userId: number): Promise<{
    campusId?: number;
    skills: string[];
    categories: string[];
    orderHistory: number[];
    bookmarkedServiceIds: number[];
    avgOrderValue: number;
    role?: string;
  }> {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        profile: {
          select: {
            collegeId: true,
            skills: true,
          },
        },
        ordersAsClient: {
          select: { serviceId: true, totalAmount: true },
          orderBy: { createdAt: 'desc' },
          take: 50,
          where: { status: { in: ['completed', 'in_progress'] } },
        },
        bookmarks: {
          select: { serviceId: true },
          where: { serviceId: { not: null } },
          take: 50,
        },
      },
    });

    if (!user) return { skills: [], categories: [], orderHistory: [], bookmarkedServiceIds: [], avgOrderValue: 0 };

    const orderHistory = user.ordersAsClient.map((o) => o.serviceId).filter(Boolean) as number[];
    const avgOrderValue = user.ordersAsClient.length > 0
      ? user.ordersAsClient.reduce((sum, o) => sum + Number(o.totalAmount), 0) / user.ordersAsClient.length
      : 0;

    const bookmarkedServiceIds = user.bookmarks
      .map((b) => b.serviceId)
      .filter(Boolean) as number[];

    return {
      campusId: user.profile?.collegeId ?? undefined,
      skills: user.profile?.skills ?? [],
      categories: [],
      orderHistory,
      bookmarkedServiceIds,
      avgOrderValue,
      role: user.role,
    };
  }

  // ─── Service Recommendations ──────────────────────────────────────────────

  async recommendServices(userId: number, limit: number = 20): Promise<RecommendedItem[]> {
    const cacheKey = `rec:services:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as RecommendedItem[];

    const signals = await this.extractUserSignals(userId);
    const exclude = [...signals.orderHistory, ...signals.bookmarkedServiceIds];

    // Scoring: skills overlap + campus affinity + rating + recency
    const services = await this.db.service.findMany({
      where: {
        status: 'published',
        id: exclude.length > 0 ? { notIn: exclude } : undefined,
        ...(signals.campusId
          ? {
              freelancer: {
                profile: { collegeId: signals.campusId },
              },
            }
          : {}),
      },
      select: {
        id: true,
        title: true,
        skills: true,
        avgRating: true,
        totalReviews: true,
        ordersCount: true,
        publishedAt: true,
        freelancer: {
          select: {
            profile: { select: { collegeId: true } },
          },
        },
      },
      orderBy: { ordersCount: 'desc' },
      take: limit * 5, // Over-fetch then score
    });

    const scored = services.map((s) => {
      let score = 0;

      // Skills overlap
      const overlap = (s.skills as string[]).filter((sk) =>
        signals.skills.some((us) => us.toLowerCase() === sk.toLowerCase()),
      ).length;
      score += overlap * 20;

      // Rating boost
      score += Number(s.avgRating ?? 0) * 10;

      // Order popularity
      score += Math.min(s.ordersCount * 0.5, 20);

      // Campus affinity
      const serviceCampusId = (s.freelancer as { profile?: { collegeId?: number } })?.profile?.collegeId;
      if (signals.campusId && serviceCampusId === signals.campusId) score += 15;

      // Recency boost (published in last 30 days)
      if (s.publishedAt) {
        const ageMs = Date.now() - new Date(s.publishedAt).getTime();
        if (ageMs < 30 * 24 * 3600 * 1000) score += 10;
      }

      return { entityType: 'service', entityId: s.id, score, reason: 'skill_match_and_popularity' };
    });

    const result = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL);

    // Persist recommendation result
    await this.persistResult(userId, 'services', result).catch(() => {});

    logger.debug(`Recommendations generated for user ${userId}: ${result.length} services`);
    return result;
  }

  // ─── Freelancer Recommendations ───────────────────────────────────────────

  async recommendFreelancers(userId: number, limit: number = 20): Promise<RecommendedItem[]> {
    const cacheKey = `rec:freelancers:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as RecommendedItem[];

    const signals = await this.extractUserSignals(userId);

    const freelancers = await this.db.user.findMany({
      where: {
        id: { not: userId },
        role: 'freelancer',
        status: 'active',
        profile: {
          ...(signals.campusId ? { collegeId: signals.campusId } : {}),
        },
      },
      select: {
        id: true,
        profile: { select: { skills: true, avgRating: true, collegeId: true } },
        services: { select: { id: true, ordersCount: true, status: true }, where: { status: 'published' } },
        _count: { select: { reviewsReceived: true } },
      },
      take: limit * 5,
    });

    const scored = freelancers.map((f) => {
      let score = 0;

      const fSkills = (f.profile?.skills as string[]) ?? [];
      const overlap = fSkills.filter((sk) =>
        signals.skills.some((us) => us.toLowerCase() === sk.toLowerCase()),
      ).length;
      score += overlap * 15;

      score += Number(f.profile?.avgRating ?? 0) * 10;
      score += Math.min(f._count.reviewsReceived * 0.5, 15);

      const activeServices = f.services.filter((s) => s.status === 'published').length;
      score += Math.min(activeServices * 3, 15);

      if (signals.campusId && f.profile?.collegeId === signals.campusId) score += 20;

      return { entityType: 'freelancer', entityId: f.id, score, reason: 'skill_and_campus_match' };
    });

    const result = scored.sort((a, b) => b.score - a.score).slice(0, limit);
    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL);
    await this.persistResult(userId, 'freelancers', result).catch(() => {});
    return result;
  }

  // ─── Startup Recommendations ──────────────────────────────────────────────

  async recommendStartups(userId: number, limit: number = 10): Promise<RecommendedItem[]> {
    const cacheKey = `rec:startups:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as RecommendedItem[];

    const signals = await this.extractUserSignals(userId);

    const startups = await this.db.startup.findMany({
      where: {
        status: 'published',
        ...(signals.campusId ? { campusHubId: undefined } : {}),
      },
      select: {
        id: true,
        tags: true,
        isVerified: true,
        teamSize: true,
        followersCount: true,
      },
      orderBy: { followersCount: 'desc' },
      take: limit * 3,
    });

    const scored = startups.map((s) => {
      let score = 0;
      const tagOverlap = (s.tags as string[]).filter((t) =>
        signals.skills.some((sk) => sk.toLowerCase().includes(t.toLowerCase())),
      ).length;
      score += tagOverlap * 10;
      if (s.isVerified) score += 20;
      score += Math.min(s.followersCount * 0.1, 15);
      return { entityType: 'startup', entityId: s.id, score, reason: 'interest_match' };
    });

    const result = scored.sort((a, b) => b.score - a.score).slice(0, limit);
    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL);
    await this.persistResult(userId, 'startups', result).catch(() => {});
    return result;
  }

  // ─── Collaborator Recommendations ────────────────────────────────────────

  async recommendCollaborators(userId: number, limit: number = 10): Promise<RecommendedItem[]> {
    const cacheKey = `rec:collaborators:${userId}`;
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached) as RecommendedItem[];

    const signals = await this.extractUserSignals(userId);

    const users = await this.db.user.findMany({
      where: {
        id: { not: userId },
        status: 'active',
        role: { in: ['freelancer', 'student'] },
      },
      select: {
        id: true,
        profile: { select: { skills: true, collegeId: true } },
      },
      take: limit * 5,
    });

    const scored = users.map((u) => {
      let score = 0;
      const uSkills = (u.profile?.skills as string[]) ?? [];
      const overlap = uSkills.filter((sk) =>
        signals.skills.some((us) => us.toLowerCase() === sk.toLowerCase()),
      ).length;
      score += overlap * 12;
      if (signals.campusId && u.profile?.collegeId === signals.campusId) score += 25;
      return { entityType: 'user', entityId: u.id, score, reason: 'skill_and_campus_match' };
    });

    const result = scored.sort((a, b) => b.score - a.score).slice(0, limit);
    await this.redis.set(cacheKey, JSON.stringify(result), CACHE_TTL);
    return result;
  }

  // ─── Persist ──────────────────────────────────────────────────────────────

  private async persistResult(
    userId: number,
    type: string,
    results: RecommendedItem[],
  ): Promise<void> {
    const expiresAt = new Date(Date.now() + CACHE_TTL * 1000);
    await this.db.recommendationResult.upsert({
      where: { userId_recommendationType: { userId, recommendationType: type } },
      create: { userId, recommendationType: type, results: results as never, expiresAt },
      update: { results: results as never, generatedAt: new Date(), expiresAt },
    });
  }

  // ─── Invalidate ───────────────────────────────────────────────────────────

  async invalidateUserCache(userId: number): Promise<void> {
    await Promise.all([
      this.redis.del(`rec:services:${userId}`),
      this.redis.del(`rec:freelancers:${userId}`),
      this.redis.del(`rec:startups:${userId}`),
      this.redis.del(`rec:collaborators:${userId}`),
    ]);
  }
}
