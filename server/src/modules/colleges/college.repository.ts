import type { College } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class CollegeRepository extends BaseRepository<College> {
  protected readonly modelName = 'college';
  protected readonly allowedSortFields = ['createdAt', 'name', 'status'];

  async findBySlug(slug: string): Promise<College | null> {
    return this.prisma.college.findUnique({ where: { slug } });
  }

  async findByDomain(domain: string): Promise<College | null> {
    return this.prisma.college.findUnique({ where: { domain } });
  }

  async findManyFiltered(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    status?: string;
    search?: string;
  }): Promise<{ data: College[]; total: number }> {
    const where: Record<string, unknown> = {};

    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { location: { contains: params.search, mode: 'insensitive' } },
        { domain: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const skip = (params.page - 1) * params.limit;
    const orderBy = this.buildOrderBy(
      params.sortBy ?? 'name',
      params.sortOrder ?? 'asc',
    );

    const [data, total] = await Promise.all([
      this.prisma.college.findMany({ where, skip, take: params.limit, orderBy }),
      this.prisma.college.count({ where }),
    ]);

    return { data, total };
  }

  async slugExists(slug: string, excludeId?: number): Promise<boolean> {
    const count = await this.prisma.college.count({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return count > 0;
  }

  async domainExists(domain: string, excludeId?: number): Promise<boolean> {
    const count = await this.prisma.college.count({
      where: {
        domain,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return count > 0;
  }

  async getStudentCount(collegeId: number): Promise<number> {
    return this.prisma.profile.count({
      where: { collegeId },
    });
  }
}
