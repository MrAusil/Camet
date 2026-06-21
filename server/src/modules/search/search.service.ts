import { prisma } from '../../common/database/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

export class SearchService {
  async unified(params: { query: string; page: number; limit: number; type?: string }): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const results: unknown[] = [];
    const q = params.query;
    const take = Math.min(params.limit, 10);

    if (!params.type || params.type === 'services') {
      const services = await prisma.service.findMany({
        where: { status: 'published', OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { shortDescription: { contains: q, mode: 'insensitive' } },
          { tags: { hasSome: [q.toLowerCase()] } },
        ]},
        take, include: { category: { select: { name: true } }, packages: { take: 1, orderBy: { price: 'asc' } } },
      });
      results.push(...services.map((s) => ({ ...s, _type: 'service' })));
    }

    if (!params.type || params.type === 'profiles') {
      const profiles = await prisma.profile.findMany({
        where: { OR: [
          { displayName: { contains: q, mode: 'insensitive' } },
          { username: { contains: q, mode: 'insensitive' } },
          { bio: { contains: q, mode: 'insensitive' } },
          { skills: { hasSome: [q.toLowerCase()] } },
        ]},
        take, include: { user: { select: { uuid: true, role: true } } },
      });
      results.push(...profiles.map((p) => ({ ...p, _type: 'profile' })));
    }

    if (!params.type || params.type === 'startups') {
      const startups = await prisma.startupProject.findMany({
        where: { status: 'active', OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ]},
        take, include: { owner: { select: { profile: { select: { displayName: true, username: true } } } } },
      });
      results.push(...startups.map((s) => ({ ...s, _type: 'startup' })));
    }

    return { data: results, meta: PaginationHelper.buildMeta({ page: params.page, limit: params.limit }, results.length) };
  }

  async searchServices(params: {
    query?: string; page: number; limit: number;
    categoryId?: number; minPrice?: number; maxPrice?: number;
    minRating?: number; sortBy?: string; sortOrder?: 'asc' | 'desc';
    skillIds?: number[];
  }): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Record<string, unknown> = { status: 'published', visibility: 'public' };

    if (params.query) {
      where.OR = [
        { title: { contains: params.query, mode: 'insensitive' } },
        { shortDescription: { contains: params.query, mode: 'insensitive' } },
        { tags: { hasSome: [params.query.toLowerCase()] } },
      ];
    }
    if (params.categoryId) where.categoryId = params.categoryId;
    if (params.minRating) where.ratingAvg = { gte: params.minRating };
    if (params.minPrice || params.maxPrice) {
      const price: Record<string, number> = {};
      if (params.minPrice) price.gte = params.minPrice;
      if (params.maxPrice) price.lte = params.maxPrice;
      where.packages = { some: { price } };
    }
    if (params.skillIds?.length) {
      where.skills = { some: { skillId: { in: params.skillIds } } };
    }

    const sortField = ['createdAt', 'ratingAvg', 'ordersCount', 'publishedAt'].includes(params.sortBy ?? '') ? params.sortBy! : 'publishedAt';

    const [data, total] = await Promise.all([
      prisma.service.findMany({
        where, skip: (params.page - 1) * params.limit, take: params.limit,
        orderBy: { [sortField]: params.sortOrder ?? 'desc' },
        include: {
          owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
          category: { select: { name: true, slug: true } },
          packages: { orderBy: { price: 'asc' }, take: 1 },
        },
      }),
      prisma.service.count({ where }),
    ]);

    return { data, meta: PaginationHelper.buildMeta({ page: params.page, limit: params.limit }, total) };
  }

  async searchProfiles(params: {
    query?: string; page: number; limit: number; skills?: string[]; collegeId?: number;
  }): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Record<string, unknown> = {};
    if (params.query) {
      where.OR = [
        { displayName: { contains: params.query, mode: 'insensitive' } },
        { username: { contains: params.query, mode: 'insensitive' } },
        { bio: { contains: params.query, mode: 'insensitive' } },
      ];
    }
    if (params.skills?.length) where.skills = { hasSome: params.skills };
    if (params.collegeId) where.collegeId = params.collegeId;

    const [data, total] = await Promise.all([
      prisma.profile.findMany({
        where, skip: (params.page - 1) * params.limit, take: params.limit,
        include: { user: { select: { uuid: true, role: true, isVerified: true } }, college: { select: { name: true, slug: true } } },
      }),
      prisma.profile.count({ where }),
    ]);

    return { data, meta: PaginationHelper.buildMeta({ page: params.page, limit: params.limit }, total) };
  }

  async suggestions(prefix: string): Promise<string[]> {
    const [services, skills] = await Promise.all([
      prisma.service.findMany({
        where: { status: 'published', title: { startsWith: prefix, mode: 'insensitive' } },
        select: { title: true }, take: 5,
      }),
      prisma.skill.findMany({
        where: { isActive: true, name: { startsWith: prefix, mode: 'insensitive' } },
        select: { name: true }, take: 5,
      }),
    ]);
    return [...new Set([...services.map((s) => s.title), ...skills.map((s) => s.name)])];
  }
}
