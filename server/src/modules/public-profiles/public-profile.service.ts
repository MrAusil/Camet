import { prisma } from '../../common/database/index.js';
import { NotFoundError } from '../../common/errors/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';

export class PublicProfileService {
  private cache = new CacheService();

  async getFullProfile(username: string): Promise<unknown> {
    const cached = await this.cache.get(CacheKeys.publicProfile(username));
    if (cached) return cached;

    const profile = await prisma.profile.findUnique({
      where: { username },
      include: {
        user: { select: { uuid: true, role: true, isVerified: true, createdAt: true } },
        college: { select: { name: true, slug: true, logo: true } },
      },
    });
    if (!profile) throw new NotFoundError('Profile', username);

    const [reputation, serviceCount, reviewCount, startupCount] = await Promise.all([
      prisma.reputationScore.findUnique({ where: { userId: profile.userId } }),
      prisma.service.count({ where: { ownerId: profile.userId, status: 'published' } }),
      prisma.review.count({ where: { revieweeId: profile.userId } }),
      prisma.startupProject.count({ where: { ownerId: profile.userId, status: 'active' } }),
    ]);

    const result = {
      ...profile,
      stats: { serviceCount, reviewCount, startupCount },
      reputation: reputation ?? { score: 0, avgRating: 0, ordersCompleted: 0 },
    };

    await this.cache.set(CacheKeys.publicProfile(username), result, CacheTTL.MEDIUM);
    return result;
  }

  async getUserServices(username: string, page: number = 1, limit: number = 20): Promise<unknown[]> {
    const profile = await prisma.profile.findUnique({ where: { username }, select: { userId: true } });
    if (!profile) throw new NotFoundError('Profile', username);

    return prisma.service.findMany({
      where: { ownerId: profile.userId, status: 'published' },
      skip: (page - 1) * limit, take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { name: true, slug: true } },
        packages: { orderBy: { price: 'asc' }, take: 1 },
      },
    });
  }

  async getUserReviews(username: string, page: number = 1, limit: number = 20): Promise<unknown[]> {
    const profile = await prisma.profile.findUnique({ where: { username }, select: { userId: true } });
    if (!profile) throw new NotFoundError('Profile', username);

    return prisma.review.findMany({
      where: { revieweeId: profile.userId },
      skip: (page - 1) * limit, take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        order: { select: { service: { select: { title: true, slug: true } } } },
      },
    });
  }

  async getUserStartups(username: string, page: number = 1, limit: number = 20): Promise<unknown[]> {
    const profile = await prisma.profile.findUnique({ where: { username }, select: { userId: true } });
    if (!profile) throw new NotFoundError('Profile', username);

    return prisma.startupProject.findMany({
      where: { ownerId: profile.userId, status: 'active' },
      skip: (page - 1) * limit, take: limit,
      orderBy: { createdAt: 'desc' },
      include: { skills: { include: { skill: true } }, _count: { select: { applications: true } } },
    });
  }
}
