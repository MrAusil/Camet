import type { Service } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class ServiceRepository extends BaseRepository<Service> {
  protected readonly modelName = 'service';
  protected readonly allowedSortFields = ['createdAt', 'ratingAvg', 'ordersCount', 'price', 'publishedAt'];

  async findBySlug(slug: string): Promise<unknown> {
    return this.prisma.service.findUnique({
      where: { slug },
      include: {
        owner: { select: { uuid: true, email: true, role: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        category: true,
        packages: { orderBy: { price: 'asc' } },
        faqs: { orderBy: { sortOrder: 'asc' } },
        requirements: { orderBy: { sortOrder: 'asc' } },
        skills: { include: { skill: true } },
      },
    });
  }

  async findByOwnerId(ownerId: number, status?: string): Promise<Service[]> {
    const where: Record<string, unknown> = { ownerId };
    if (status) where.status = status;
    return this.prisma.service.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { category: true, packages: true, _count: { select: { orders: true } } },
    });
  }

  async browse(params: {
    page: number; limit: number; sortBy?: string; sortOrder?: 'asc' | 'desc';
    categoryId?: number; search?: string; tags?: string[];
    minPrice?: number; maxPrice?: number; minRating?: number;
    campusId?: number; visibility?: string;
  }): Promise<{ data: Service[]; total: number }> {
    const where: Record<string, unknown> = { status: 'published' };

    if (params.visibility) where.visibility = params.visibility;
    if (params.categoryId) where.categoryId = params.categoryId;
    if (params.minRating) where.ratingAvg = { gte: params.minRating };
    if (params.tags && params.tags.length > 0) where.tags = { hasSome: params.tags };

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { shortDescription: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
        { tags: { hasSome: [params.search.toLowerCase()] } },
      ];
    }

    // Price filter via package relation
    if (params.minPrice || params.maxPrice) {
      const priceFilter: Record<string, unknown> = {};
      if (params.minPrice) priceFilter.gte = params.minPrice;
      if (params.maxPrice) priceFilter.lte = params.maxPrice;
      where.packages = { some: { price: priceFilter } };
    }

    // Campus filter via owner's profile
    if (params.campusId) {
      where.owner = { profile: { collegeId: params.campusId } };
    }

    const skip = (params.page - 1) * params.limit;
    const sortField = this.allowedSortFields.includes(params.sortBy ?? '') ? params.sortBy! : 'publishedAt';
    const orderBy = { [sortField]: params.sortOrder ?? 'desc' };

    const [data, total] = await Promise.all([
      this.prisma.service.findMany({
        where, skip, take: params.limit, orderBy,
        include: {
          owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
          category: { select: { name: true, slug: true } },
          packages: { orderBy: { price: 'asc' }, take: 1 },
          _count: { select: { orders: true } },
        },
      }),
      this.prisma.service.count({ where }),
    ]);
    return { data, total };
  }

  async slugExists(slug: string, excludeId?: number): Promise<boolean> {
    const count = await this.prisma.service.count({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
    });
    return count > 0;
  }

  async incrementViews(id: number): Promise<void> {
    await this.prisma.service.update({ where: { id }, data: { views: { increment: 1 } } });
  }

  async incrementImpressions(ids: number[]): Promise<void> {
    await this.prisma.service.updateMany({ where: { id: { in: ids } }, data: { impressions: { increment: 1 } } });
  }

  async updateStats(id: number, data: Record<string, unknown>): Promise<void> {
    await this.prisma.service.update({ where: { id }, data });
  }

  async setSkills(serviceId: number, skillIds: number[]): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.serviceSkill.deleteMany({ where: { serviceId } }),
      ...skillIds.map((skillId) =>
        this.prisma.serviceSkill.create({ data: { serviceId, skillId } }),
      ),
    ]);
  }
}
