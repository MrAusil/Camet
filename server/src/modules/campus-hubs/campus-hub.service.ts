import { prisma } from '../../common/database/index.js';
import { NotFoundError } from '../../common/errors/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';

export class CampusHubService {
  private cache = new CacheService();

  async list(): Promise<unknown[]> {
    return prisma.campusHub.findMany({
      include: { college: { select: { name: true, slug: true, logo: true, location: true } } },
      orderBy: { membersCount: 'desc' },
    });
  }

  async findBySlug(slug: string): Promise<unknown> {
    const cached = await this.cache.get(CacheKeys.campusHub(slug));
    if (cached) return cached;

    const college = await prisma.college.findUnique({ where: { slug }, include: { campusHub: true } });
    if (!college) throw new NotFoundError('Campus', slug);

    // Auto-create hub if missing
    let hub = college.campusHub;
    if (!hub) {
      hub = await prisma.campusHub.create({ data: { collegeId: college.id } });
    }

    // Calculate live metrics
    const [membersCount, servicesCount, startupsCount] = await Promise.all([
      prisma.profile.count({ where: { collegeId: college.id } }),
      prisma.service.count({ where: { status: 'published', owner: { profile: { collegeId: college.id } } } }),
      prisma.startupProject.count({ where: { status: 'active', campusId: college.id } }),
    ]);

    const result = { ...hub, college, membersCount, servicesCount, startupsCount };
    await this.cache.set(CacheKeys.campusHub(slug), result, CacheTTL.MEDIUM);
    return result;
  }

  async getLeaderboard(slug: string, limit: number = 10): Promise<unknown[]> {
    const college = await prisma.college.findUnique({ where: { slug } });
    if (!college) throw new NotFoundError('Campus', slug);

    return prisma.reputationScore.findMany({
      where: { user: { profile: { collegeId: college.id } } },
      orderBy: { score: 'desc' },
      take: limit,
      include: {
        user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
      },
    });
  }

  async getServices(slug: string, page: number = 1, limit: number = 20): Promise<unknown> {
    const college = await prisma.college.findUnique({ where: { slug } });
    if (!college) throw new NotFoundError('Campus', slug);

    return prisma.service.findMany({
      where: { status: 'published', owner: { profile: { collegeId: college.id } } },
      skip: (page - 1) * limit, take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        category: { select: { name: true, slug: true } },
        packages: { orderBy: { price: 'asc' }, take: 1 },
      },
    });
  }

  async getStartups(slug: string, page: number = 1, limit: number = 20): Promise<unknown> {
    const college = await prisma.college.findUnique({ where: { slug } });
    if (!college) throw new NotFoundError('Campus', slug);

    return prisma.startupProject.findMany({
      where: { status: 'active', campusId: college.id },
      skip: (page - 1) * limit, take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        skills: { include: { skill: true } },
      },
    });
  }
}
