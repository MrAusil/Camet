import type { User } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class UserRepository extends BaseRepository<User> {
  protected readonly modelName = 'user';
  protected readonly allowedSortFields = ['createdAt', 'email', 'role', 'status', 'lastLoginAt'];

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async findByUuid(uuid: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { uuid, deletedAt: null },
    });
  }

  async findByUuidWithProfile(uuid: string): Promise<(User & { profile: unknown }) | null> {
    return this.prisma.user.findFirst({
      where: { uuid, deletedAt: null },
      include: { profile: true },
    });
  }

  async findManyFiltered(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    role?: string;
    status?: string;
    search?: string;
  }): Promise<{ data: User[]; total: number }> {
    const where: Record<string, unknown> = { deletedAt: null };

    if (params.role) where.role = params.role;
    if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { email: { contains: params.search, mode: 'insensitive' } },
        { profile: { displayName: { contains: params.search, mode: 'insensitive' } } },
        { profile: { username: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const skip = (params.page - 1) * params.limit;
    const orderBy = this.buildOrderBy(
      params.sortBy ?? 'createdAt',
      params.sortOrder ?? 'desc',
    );

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: params.limit,
        orderBy,
        include: { profile: { select: { displayName: true, username: true, avatar: true } } },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data, total };
  }

  async updateRole(id: number, role: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { role: role as User['role'] },
    });
  }

  async updateStatus(id: number, status: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { status: status as User['status'] },
    });
  }

  async getStats(): Promise<{
    total: number;
    byRole: Record<string, number>;
    byStatus: Record<string, number>;
    recentSignups: number;
  }> {
    const [total, byRole, byStatus, recentSignups] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.groupBy({
        by: ['role'],
        _count: { role: true },
        where: { deletedAt: null },
      }),
      this.prisma.user.groupBy({
        by: ['status'],
        _count: { status: true },
        where: { deletedAt: null },
      }),
      this.prisma.user.count({
        where: {
          deletedAt: null,
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    return {
      total,
      byRole: Object.fromEntries(byRole.map((r) => [r.role, r._count.role])),
      byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count.status])),
      recentSignups,
    };
  }
}
