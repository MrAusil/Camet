import { prisma } from '../../common/database/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';

export class DiscoverService {
  private cache = new CacheService();

  async trending(page: number = 1, limit: number = 20): Promise<unknown[]> {
    return this.cached(`trending:${page}`, () =>
      prisma.service.findMany({
        where: { status: 'published', visibility: 'public' },
        orderBy: [{ views: 'desc' }, { ordersCount: 'desc' }],
        skip: (page - 1) * limit, take: limit,
        include: this.serviceIncludes(),
      }),
    );
  }

  async featured(page: number = 1, limit: number = 20): Promise<unknown[]> {
    return this.cached(`featured:${page}`, () =>
      prisma.service.findMany({
        where: { status: 'published', visibility: 'public', ratingAvg: { gte: 4.5 }, ratingCount: { gte: 3 } },
        orderBy: { ratingAvg: 'desc' },
        skip: (page - 1) * limit, take: limit,
        include: this.serviceIncludes(),
      }),
    );
  }

  async topRated(page: number = 1, limit: number = 20): Promise<unknown[]> {
    return this.cached(`toprated:${page}`, () =>
      prisma.service.findMany({
        where: { status: 'published', visibility: 'public', ratingCount: { gte: 1 } },
        orderBy: [{ ratingAvg: 'desc' }, { ratingCount: 'desc' }],
        skip: (page - 1) * limit, take: limit,
        include: this.serviceIncludes(),
      }),
    );
  }

  async mostOrdered(page: number = 1, limit: number = 20): Promise<unknown[]> {
    return this.cached(`mostordered:${page}`, () =>
      prisma.service.findMany({
        where: { status: 'published', visibility: 'public', ordersCount: { gte: 1 } },
        orderBy: { ordersCount: 'desc' },
        skip: (page - 1) * limit, take: limit,
        include: this.serviceIncludes(),
      }),
    );
  }

  async newest(page: number = 1, limit: number = 20): Promise<unknown[]> {
    return this.cached(`newest:${page}`, () =>
      prisma.service.findMany({
        where: { status: 'published', visibility: 'public' },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit, take: limit,
        include: this.serviceIncludes(),
      }),
    );
  }

  async campusTrending(slug: string, page: number = 1, limit: number = 20): Promise<unknown[]> {
    const college = await prisma.college.findUnique({ where: { slug } });
    if (!college) return [];

    return prisma.service.findMany({
      where: { status: 'published', owner: { profile: { collegeId: college.id } } },
      orderBy: [{ views: 'desc' }, { ordersCount: 'desc' }],
      skip: (page - 1) * limit, take: limit,
      include: this.serviceIncludes(),
    });
  }

  async recommended(userId: number, limit: number = 20): Promise<unknown[]> {
    // Skill-based recommendations: find services matching user's skills
    const profile = await prisma.profile.findUnique({ where: { userId }, select: { skills: true, collegeId: true } });
    if (!profile || profile.skills.length === 0) {
      return this.trending(1, limit);
    }

    const services = await prisma.service.findMany({
      where: {
        status: 'published', visibility: 'public',
        ownerId: { not: userId },
        OR: [
          { tags: { hasSome: profile.skills } },
          { skills: { some: { skill: { name: { in: profile.skills, mode: 'insensitive' } } } } },
        ],
      },
      orderBy: { ratingAvg: 'desc' },
      take: limit,
      include: this.serviceIncludes(),
    });

    return services.length > 0 ? services : this.trending(1, limit);
  }

  private serviceIncludes() {
    return {
      owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
      category: { select: { name: true, slug: true } },
      packages: { orderBy: { price: 'asc' as const }, take: 1 },
    };
  }

  private async cached(key: string, fetcher: () => Promise<unknown[]>): Promise<unknown[]> {
    const cacheKey = CacheKeys.discoverFeed(key, 1);
    const cached = await this.cache.get<unknown[]>(cacheKey);
    if (cached) return cached;
    const data = await fetcher();
    await this.cache.set(cacheKey, data, CacheTTL.MEDIUM);
    return data;
  }
}
