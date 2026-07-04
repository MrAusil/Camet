import { PrismaService } from '../../common/database/index.js';
import { RedisService } from '../../common/cache/index.js';
import { logger } from '../../common/logging/index.js';

interface ScoredItem {
  id: number;
  score: number;
  [key: string]: unknown;
}

export class RecommendationsService {
  private db = PrismaService.getInstance().client;
  private redis = RedisService.getInstance();
  private readonly TTL = 3600; // 1 hour cache

  // ─── Signal Extraction ────────────────────────────────────────────────────

  private async getUserSignals(userId: number): Promise<{
    viewedServiceIds: number[];
    boughtFromCategories: number[];
    skills: string[];
    collegeId: number | null;
    bookmarkedServiceIds: number[];
  }> {
    const cacheKey = `signals:user:${userId}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached) as ReturnType<typeof this.getUserSignals> extends Promise<infer T> ? T : never;

    const [user, orders, bookmarks] = await Promise.all([
      this.db.user.findUnique({
        where: { id: userId },
        include: {
          profile: { select: { collegeId: true, skills: true } },
          bookmarks: { select: { targetId: true, targetType: true }, take: 50 },
        },
      }),
      this.db.order.findMany({
        where: { buyerId: userId, status: 'completed' },
        include: { service: { select: { id: true, categoryId: true } } },
        take: 20,
        orderBy: { completedAt: 'desc' },
      }),
      this.db.bookmark.findMany({
        where: { userId, targetType: 'service' },
        select: { targetId: true },
        take: 30,
      }),
    ]);

    const signals = {
      viewedServiceIds: orders.map((o) => o.service.id),
      boughtFromCategories: orders
        .map((o) => o.service.categoryId)
        .filter((c): c is number => c !== null),
      skills: user?.profile?.skills ?? [],
      collegeId: user?.profile?.collegeId ?? null,
      bookmarkedServiceIds: bookmarks.map((b) => b.targetId),
    };

    await this.redis.client.setex(cacheKey, 900, JSON.stringify(signals));
    return signals;
  }

  // ─── Recommend Services ──────────────────────────────────────────────────

  async recommendServices(userId: number, limit: number = 20): Promise<unknown[]> {
    const cacheKey = `recs:services:${userId}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached) as unknown[];

    const signals = await this.getUserSignals(userId);

    const services = await this.db.service.findMany({
      where: {
        status: 'published',
        id: { notIn: signals.viewedServiceIds },
        ...(signals.boughtFromCategories.length > 0
          ? { categoryId: { in: signals.boughtFromCategories } }
          : {}),
      },
      include: {
        owner: { include: { profile: { select: { displayName: true, avatar: true } } } },
        packages: { select: { price: true }, take: 1, orderBy: { price: 'asc' } },
        category: { select: { name: true } },
      },
      orderBy: [{ ratingAvg: 'desc' }, { ordersCount: 'desc' }],
      take: limit * 2,
    });

    const scored: ScoredItem[] = services.map((s) => {
      let score = s.ratingAvg * 20 + Math.min(s.ordersCount * 2, 40);

      // Boost if service tags overlap with user skills
      const tagOverlap = s.tags.filter((t) => signals.skills.includes(t)).length;
      score += tagOverlap * 5;

      // Boost if same campus
      const ownerCollegeId = (s.owner as { profile?: { collegeId?: number | null } } | null)?.profile?.collegeId;
      if (ownerCollegeId && ownerCollegeId === signals.collegeId) score += 15;

      return { ...s, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const result = scored.slice(0, limit);

    await this.redis.client.setex(cacheKey, this.TTL, JSON.stringify(result));
    return result;
  }

  // ─── Recommend Freelancers ──────────────────────────────────────────────

  async recommendFreelancers(userId: number, limit: number = 20): Promise<unknown[]> {
    const cacheKey = `recs:freelancers:${userId}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached) as unknown[];

    const signals = await this.getUserSignals(userId);

    const profiles = await this.db.profile.findMany({
      where: {
        userId: { not: userId },
        user: { status: 'active' },
        ...(signals.collegeId ? { collegeId: signals.collegeId } : {}),
      },
      include: {
        user: {
          include: {
            services: {
              where: { status: 'published' },
              select: { id: true, ratingAvg: true, ordersCount: true },
            },
            reputation: { select: { score: true } },
          },
        },
      },
      take: limit * 2,
    });

    const scored: ScoredItem[] = profiles.map((p) => {
      const services = p.user.services;
      const avgRating = services.length > 0
        ? services.reduce((s, srv) => s + srv.ratingAvg, 0) / services.length
        : 0;
      const totalOrders = services.reduce((s, srv) => s + srv.ordersCount, 0);
      const skillOverlap = p.skills.filter((sk) => signals.skills.includes(sk)).length;
      const reputationScore = (p.user.reputation?.score ?? 0) / 100;

      const score = avgRating * 20 + Math.min(totalOrders, 50) + skillOverlap * 10 + reputationScore * 20;
      return { ...p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const result = scored.slice(0, limit);

    await this.redis.client.setex(cacheKey, this.TTL, JSON.stringify(result));
    return result;
  }

  // ─── Recommend Startups ──────────────────────────────────────────────────

  async recommendStartups(userId: number, limit: number = 10): Promise<unknown[]> {
    const cacheKey = `recs:startups:${userId}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached) as unknown[];

    const signals = await this.getUserSignals(userId);

    const projects = await this.db.startupProject.findMany({
      where: {
        ownerId: { not: userId },
        status: 'active',
        ...(signals.collegeId ? { campusId: signals.collegeId } : {}),
      },
      include: {
        owner: {
          include: {
            profile: { select: { displayName: true, avatar: true, collegeId: true } },
          },
        },
        skills: { include: { skill: { select: { name: true } } } },
        _count: { select: { applications: true } },
      },
      take: limit * 2,
      orderBy: { createdAt: 'desc' },
    });

    const scored: ScoredItem[] = projects.map((p) => {
      const projectSkillNames = p.skills.map((s) => s.skill.name);
      const skillOverlap = projectSkillNames.filter((sk) => signals.skills.includes(sk)).length;
      const ownerCollegeId = p.owner.profile?.collegeId;
      const sameCampus = ownerCollegeId === signals.collegeId ? 20 : 0;

      const score = skillOverlap * 15 + sameCampus + Math.min(p._count.applications * 2, 20);
      return { ...p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const result = scored.slice(0, limit);

    await this.redis.client.setex(cacheKey, this.TTL, JSON.stringify(result));
    return result;
  }

  // ─── Recommend Collaborators ──────────────────────────────────────────────

  async recommendCollaborators(userId: number, limit: number = 10): Promise<unknown[]> {
    const cacheKey = `recs:collaborators:${userId}`;
    const cached = await this.redis.client.get(cacheKey);
    if (cached) return JSON.parse(cached) as unknown[];

    const signals = await this.getUserSignals(userId);
    if (signals.skills.length === 0) return [];

    const profiles = await this.db.profile.findMany({
      where: {
        userId: { not: userId },
        user: { status: 'active' },
        skills: { hasSome: signals.skills },
        ...(signals.collegeId ? { collegeId: signals.collegeId } : {}),
      },
      include: {
        user: { select: { id: true, email: true } },
      },
      take: limit,
    });

    await this.redis.client.setex(cacheKey, this.TTL, JSON.stringify(profiles));
    return profiles;
  }

  // ─── Cache Invalidation ──────────────────────────────────────────────────

  async invalidateUserCache(userId: number): Promise<void> {
    const keys = [
      `signals:user:${userId}`,
      `recs:services:${userId}`,
      `recs:freelancers:${userId}`,
      `recs:startups:${userId}`,
      `recs:collaborators:${userId}`,
    ];
    for (const key of keys) {
      await this.redis.client.del(key);
    }
    logger.debug(`Recommendation cache invalidated for userId=${userId}`);
  }
}
