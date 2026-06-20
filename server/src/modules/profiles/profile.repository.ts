import type { Profile } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class ProfileRepository extends BaseRepository<Profile> {
  protected readonly modelName = 'profile';
  protected readonly allowedSortFields = ['createdAt', 'username', 'displayName'];

  async findByUserId(userId: number): Promise<Profile | null> {
    return this.prisma.profile.findUnique({
      where: { userId },
      include: { college: true },
    });
  }

  async findByUsername(username: string): Promise<(Profile & { user: unknown; college: unknown }) | null> {
    return this.prisma.profile.findUnique({
      where: { username },
      include: {
        user: {
          select: {
            uuid: true,
            email: true,
            role: true,
            status: true,
            isVerified: true,
            createdAt: true,
          },
        },
        college: true,
      },
    });
  }

  async search(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    skills?: string[];
    collegeId?: number;
    search?: string;
  }): Promise<{ data: Profile[]; total: number }> {
    const where: Record<string, unknown> = {};

    if (params.skills && params.skills.length > 0) {
      where.skills = { hasSome: params.skills };
    }
    if (params.collegeId) {
      where.collegeId = params.collegeId;
    }
    if (params.search) {
      where.OR = [
        { displayName: { contains: params.search, mode: 'insensitive' } },
        { username: { contains: params.search, mode: 'insensitive' } },
        { bio: { contains: params.search, mode: 'insensitive' } },
        { skills: { hasSome: [params.search.toLowerCase()] } },
      ];
    }

    const skip = (params.page - 1) * params.limit;
    const orderBy = this.buildOrderBy(
      params.sortBy ?? 'createdAt',
      params.sortOrder ?? 'desc',
    );

    const [data, total] = await Promise.all([
      this.prisma.profile.findMany({
        where,
        skip,
        take: params.limit,
        orderBy,
        include: {
          user: {
            select: { uuid: true, role: true, isVerified: true },
          },
          college: {
            select: { name: true, slug: true },
          },
        },
      }),
      this.prisma.profile.count({ where }),
    ]);

    return { data, total };
  }

  async updateByUserId(userId: number, data: Record<string, unknown>): Promise<Profile> {
    return this.prisma.profile.update({
      where: { userId },
      data,
      include: { college: true },
    });
  }

  async usernameExists(username: string, excludeUserId?: number): Promise<boolean> {
    const count = await this.prisma.profile.count({
      where: {
        username,
        ...(excludeUserId ? { userId: { not: excludeUserId } } : {}),
      },
    });
    return count > 0;
  }
}
