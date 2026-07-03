import { PrismaService } from '../../common/database/index.js';
import { logger } from '../../common/logging/index.js';

export class CampusNetworkService {
  private db = PrismaService.getInstance().client;

  // ─── Relationships ─────────────────────────────────────────────────────────

  async createRelationship(
    campusAId: number,
    campusBId: number,
    relationshipType: string,
    metadata?: Record<string, unknown>,
    _initiatedBy?: number,
  ): Promise<{ id: number }> {
    if (campusAId === campusBId) throw new Error('Cannot create relationship with itself');

    const [a, b] = campusAId < campusBId ? [campusAId, campusBId] : [campusBId, campusAId];

    const existing = await this.db.campusRelationship.findUnique({
      where: { campusAId_campusBId: { campusAId: a, campusBId: b } },
    });

    if (existing) throw new Error('Relationship already exists');

    const relationship = await this.db.campusRelationship.create({
      data: {
        campusAId: a,
        campusBId: b,
        relationshipType,
        metadata: (metadata ?? {}) as never,
      },
      select: { id: true },
    });

    logger.info(`Campus relationship created: ${a} <-> ${b} [${relationshipType}]`);
    return relationship;
  }

  async activateRelationship(relationshipId: number): Promise<void> {
    await this.db.campusRelationship.update({
      where: { id: relationshipId },
      data: { isActive: true },
    });
  }

  async deactivateRelationship(relationshipId: number): Promise<void> {
    await this.db.campusRelationship.update({
      where: { id: relationshipId },
      data: { isActive: false },
    });
  }

  async getCampusRelationships(campusId: number): Promise<unknown[]> {
    return this.db.campusRelationship.findMany({
      where: {
        OR: [{ campusAId: campusId }, { campusBId: campusId }],
        isActive: true,
      },
      include: {
        campusA: { select: { id: true, name: true, slug: true, logo: true } },
        campusB: { select: { id: true, name: true, slug: true, logo: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getNetwork(): Promise<{
    nodes: Array<{ id: number; name: string; slug: string; userCount: number }>;
    edges: Array<{ source: number; target: number; type: string; weight: number }>;
  }> {
    const [campuses, relationships] = await Promise.all([
      this.db.college.findMany({
        select: {
          id: true,
          name: true,
          slug: true,
          _count: { select: { profiles: true } },
        },
        where: { status: 'active' },
      }),
      this.db.campusRelationship.findMany({
        where: { isActive: true },
        select: { campusAId: true, campusBId: true, relationshipType: true, strength: true },
      }),
    ]);

    const nodes = campuses.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      userCount: c._count.profiles,
    }));

    const edges = relationships.map((r) => ({
      source: r.campusAId,
      target: r.campusBId,
      type: r.relationshipType,
      weight: r.strength,
    }));

    return { nodes, edges };
  }

  // ─── Analytics ─────────────────────────────────────────────────────────────

  async getCampusAnalytics(campusId: number, period: 'day' | 'week' | 'month' = 'week'): Promise<{
    latestSnapshot: unknown;
    periodGrowth: unknown;
  }> {
    const latest = await this.db.campusAnalytics.findFirst({
      where: { campusId },
      orderBy: { date: 'desc' },
    });

    const daysBack = period === 'day' ? 1 : period === 'week' ? 7 : 30;
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const periodGrowth = await this.db.campusAnalytics.findFirst({
      where: { campusId, date: { gte: since } },
      orderBy: { date: 'asc' },
    });

    return { latestSnapshot: latest, periodGrowth };
  }

  async generateCampusSnapshot(campusId: number): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      newUsers, activeUsers, newServices,
      ordersPlaced, ordersCompleted, gmvResult,
      newStartups, applicationsSubmitted, relationships,
    ] = await Promise.all([
      this.db.profile.count({
        where: { collegeId: campusId, createdAt: { gte: today } },
      }),
      this.db.user.count({
        where: { status: 'active', profile: { collegeId: campusId } },
      }),
      this.db.service.count({
        where: { publishedAt: { gte: today }, freelancer: { profile: { collegeId: campusId } } },
      }),
      this.db.order.count({
        where: { createdAt: { gte: today } },
      }),
      this.db.order.count({
        where: { status: 'completed', completedAt: { gte: today } },
      }),
      this.db.order.aggregate({
        where: { status: 'completed', completedAt: { gte: today } },
        _sum: { totalAmount: true },
      }),
      this.db.campusHub.count({
        where: { college: { id: campusId } },
      }),
      this.db.startupApplication.count({
        where: { createdAt: { gte: today } },
      }),
      this.db.campusRelationship.count({
        where: {
          OR: [{ campusAId: campusId }, { campusBId: campusId }],
          isActive: true,
        },
      }),
    ]);

    const networkScore = Math.min(100, relationships * 10 + Math.min(activeUsers * 0.1, 50));

    await this.db.campusAnalytics.upsert({
      where: { campusId_date: { campusId, date: today } },
      create: {
        campusId,
        date: today,
        newUsers,
        activeUsers,
        newServices,
        ordersPlaced,
        ordersCompleted,
        gmv: Number(gmvResult._sum.totalAmount ?? 0),
        newStartups,
        applicationsSubmitted,
        networkScore,
      },
      update: {
        newUsers, activeUsers, newServices, ordersPlaced, ordersCompleted,
        gmv: Number(gmvResult._sum.totalAmount ?? 0),
        newStartups, applicationsSubmitted, networkScore,
      },
    });

    logger.info(`Campus analytics snapshot generated: campusId=${campusId}`);
  }

  async getAllCampusStats(): Promise<unknown[]> {
    return this.db.college.findMany({
      where: { status: 'active' },
      select: {
        id: true,
        name: true,
        slug: true,
        location: true,
        logo: true,
        _count: {
          select: {
            profiles: true,
            campusRelationshipsA: true,
            campusRelationshipsB: true,
          },
        },
        campusAnalytics: { orderBy: { date: 'desc' }, take: 1 },
      },
      orderBy: { name: 'asc' },
    });
  }
}
