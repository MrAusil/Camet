import { PrismaService } from '../../common/database/index.js';
import { logger } from '../../common/logging/index.js';
import type { CampusRelationshipType } from '@prisma/client';

export class CampusNetworkService {
  private db = PrismaService.getInstance().getClient();

  // ─── Relationships ─────────────────────────────────────────────────────────

  async createRelationship(
    campusAId: number,
    campusBId: number,
    type: CampusRelationshipType,
    metadata?: Record<string, unknown>,
    initiatedBy?: number,
  ): Promise<{ id: number }> {
    if (campusAId === campusBId) throw new Error('Cannot create relationship with itself');

    // Ensure canonical ordering (smaller ID first)
    const [a, b] = campusAId < campusBId ? [campusAId, campusBId] : [campusBId, campusAId];

    const existing = await this.db.campusRelationship.findFirst({
      where: { campusAId: a, campusBId: b, type },
    });

    if (existing) throw new Error('Relationship already exists');

    const relationship = await this.db.campusRelationship.create({
      data: {
        campusAId: a,
        campusBId: b,
        type,
        metadata: (metadata ?? {}) as never,
        initiatedBy,
      },
      select: { id: true },
    });

    logger.info(`Campus relationship created: ${a} <-> ${b} [${type}]`);
    return relationship;
  }

  async acceptRelationship(relationshipId: number): Promise<void> {
    await this.db.campusRelationship.update({
      where: { id: relationshipId },
      data: { status: 'active', activatedAt: new Date() },
    });
  }

  async deactivateRelationship(relationshipId: number): Promise<void> {
    await this.db.campusRelationship.update({
      where: { id: relationshipId },
      data: { status: 'inactive' },
    });
  }

  async getCampusRelationships(campusId: number): Promise<unknown[]> {
    return this.db.campusRelationship.findMany({
      where: {
        OR: [{ campusAId: campusId }, { campusBId: campusId }],
        status: 'active',
      },
      include: {
        campusA: { select: { id: true, name: true, slug: true, logoUrl: true } },
        campusB: { select: { id: true, name: true, slug: true, logoUrl: true } },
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
        where: { status: 'active' },
        select: { campusAId: true, campusBId: true, type: true },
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
      type: r.type,
      weight: 1,
    }));

    return { nodes, edges };
  }

  // ─── Analytics ─────────────────────────────────────────────────────────────

  async getCampusAnalytics(campusId: number, period: 'day' | 'week' | 'month' = 'week'): Promise<{
    latestSnapshot: unknown;
    growth: unknown;
  }> {
    const latest = await this.db.campusAnalytics.findFirst({
      where: { campusId },
      orderBy: { date: 'desc' },
    });

    const daysBack = period === 'day' ? 1 : period === 'week' ? 7 : 30;
    const since = new Date();
    since.setDate(since.getDate() - daysBack);

    const growth = await this.db.campusAnalytics.findFirst({
      where: { campusId, date: { gte: since } },
      orderBy: { date: 'asc' },
    });

    return { latestSnapshot: latest, growth };
  }

  async generateCampusSnapshot(campusId: number): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, activeUsers, totalServices, totalOrders, totalRevenue,
      totalStartups, totalApplications, campusRelationships,
    ] = await Promise.all([
      this.db.profile.count({ where: { collegeId: campusId } }),
      this.db.user.count({
        where: { status: 'active', profile: { collegeId: campusId } },
      }),
      this.db.service.count({
        where: { status: 'published', freelancer: { profile: { collegeId: campusId } } },
      }),
      this.db.order.count({
        where: { client: { profile: { collegeId: campusId } } },
      }),
      this.db.order.aggregate({
        where: {
          status: 'completed',
          client: { profile: { collegeId: campusId } },
        },
        _sum: { totalAmount: true },
      }),
      this.db.startup.count({ where: { campusHub: { collegeId: campusId } } }),
      this.db.startupApplication.count({
        where: { applicant: { profile: { collegeId: campusId } } },
      }),
      this.db.campusRelationship.count({
        where: {
          OR: [{ campusAId: campusId }, { campusBId: campusId }],
          status: 'active',
        },
      }),
    ]);

    await this.db.campusAnalytics.upsert({
      where: { campusId_date: { campusId, date: today } },
      create: {
        campusId,
        date: today,
        totalUsers,
        activeUsers,
        newUsers: 0,
        totalServices,
        activeServices: totalServices,
        newServices: 0,
        totalOrders,
        newOrders: 0,
        completedOrders: 0,
        totalRevenue: Number(totalRevenue._sum.totalAmount ?? 0),
        platformRevenue: 0,
        totalStartups,
        totalApplications,
        crossCampusOrders: 0,
        campusRelationships,
      },
      update: {
        totalUsers, activeUsers, totalServices, totalOrders,
        totalRevenue: Number(totalRevenue._sum.totalAmount ?? 0),
        totalStartups, totalApplications, campusRelationships,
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
        state: true,
        logoUrl: true,
        _count: {
          select: {
            profiles: true,
            campusRelationshipsA: true,
            campusRelationshipsB: true,
          },
        },
        analytics: { orderBy: { date: 'desc' }, take: 1 },
      },
      orderBy: { name: 'asc' },
    });
  }
}
