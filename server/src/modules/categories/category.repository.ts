import type { Category } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class CategoryRepository extends BaseRepository<Category> {
  protected readonly modelName = 'category';
  protected readonly allowedSortFields = ['sortOrder', 'name', 'createdAt'];

  async findBySlug(slug: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { slug } });
  }

  async findRoots(): Promise<Category[]> {
    return this.prisma.category.findMany({
      where: { parentId: null, isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
  }

  async findBySlugWithChildren(slug: string): Promise<(Category & { children: Category[] }) | null> {
    return this.prisma.category.findUnique({
      where: { slug },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
  }

  async findWithServiceCounts(): Promise<(Category & { _count: { services: number } })[]> {
    return this.prisma.category.findMany({
      where: { parentId: null, isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: { select: { services: true } },
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          include: { _count: { select: { services: true } } },
        },
      },
    });
  }

  async slugExists(slug: string, excludeId?: number): Promise<boolean> {
    const count = await this.prisma.category.count({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
    });
    return count > 0;
  }
}
