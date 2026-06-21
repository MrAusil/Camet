import type { Skill } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class SkillRepository extends BaseRepository<Skill> {
  protected readonly modelName = 'skill';
  protected readonly allowedSortFields = ['name', 'createdAt'];

  async findBySlug(slug: string): Promise<Skill | null> {
    return this.prisma.skill.findUnique({ where: { slug } });
  }

  async findByName(name: string): Promise<Skill | null> {
    return this.prisma.skill.findUnique({ where: { name } });
  }

  async search(params: { search?: string; category?: string; page: number; limit: number }): Promise<{ data: Skill[]; total: number }> {
    const where: Record<string, unknown> = { isActive: true };
    if (params.search) {
      where.name = { contains: params.search, mode: 'insensitive' };
    }
    if (params.category) {
      where.category = params.category;
    }

    const [data, total] = await Promise.all([
      this.prisma.skill.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { serviceSkills: true, startupSkills: true } },
        },
      }),
      this.prisma.skill.count({ where }),
    ]);

    return { data, total };
  }

  async autocomplete(prefix: string, limit: number = 10): Promise<Skill[]> {
    return this.prisma.skill.findMany({
      where: { name: { startsWith: prefix, mode: 'insensitive' }, isActive: true },
      take: limit,
      orderBy: { name: 'asc' },
    });
  }

  async findByIds(ids: number[]): Promise<Skill[]> {
    return this.prisma.skill.findMany({ where: { id: { in: ids }, isActive: true } });
  }

  async slugExists(slug: string, excludeId?: number): Promise<boolean> {
    const count = await this.prisma.skill.count({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
    });
    return count > 0;
  }

  async nameExists(name: string, excludeId?: number): Promise<boolean> {
    const count = await this.prisma.skill.count({
      where: { name, ...(excludeId ? { id: { not: excludeId } } : {}) },
    });
    return count > 0;
  }
}
