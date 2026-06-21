import type { Category } from '@prisma/client';
import { CategoryRepository } from './category.repository.js';
import { NotFoundError, ConflictError, BadRequestError } from '../../common/errors/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';

export class CategoryService {
  private repo = new CategoryRepository();
  private cache = new CacheService();

  async findAll(): Promise<unknown> {
    return this.cache.getOrSet(
      CacheKeys.categoriesTree(),
      () => this.repo.findRoots(),
      CacheTTL.LONG,
    );
  }

  async findAllWithCounts(): Promise<unknown> {
    return this.repo.findWithServiceCounts();
  }

  async findBySlug(slug: string): Promise<unknown> {
    const cached = await this.cache.get(CacheKeys.categoryBySlug(slug));
    if (cached) return cached;

    const cat = await this.repo.findBySlugWithChildren(slug);
    if (!cat) throw new NotFoundError('Category', slug);

    await this.cache.set(CacheKeys.categoryBySlug(slug), cat, CacheTTL.LONG);
    return cat;
  }

  async create(input: { name: string; slug: string; description?: string; icon?: string; parentId?: number; sortOrder?: number }): Promise<Category> {
    const exists = await this.repo.slugExists(input.slug);
    if (exists) throw new ConflictError('A category with this slug already exists');

    if (input.parentId) {
      const parent = await this.repo.findById(input.parentId);
      if (!parent) throw new BadRequestError('Parent category not found');
    }

    const cat = await this.repo.create(input) as Category;
    await this.cache.invalidatePattern(CacheKeys.categoriesPattern());
    return cat;
  }

  async update(id: number, input: Record<string, unknown>): Promise<Category> {
    const cat = await this.repo.findById(id);
    if (!cat) throw new NotFoundError('Category');

    if (input.slug && input.slug !== cat.slug) {
      const exists = await this.repo.slugExists(input.slug as string, id);
      if (exists) throw new ConflictError('A category with this slug already exists');
    }

    const updated = await this.repo.update(id, input) as Category;
    await this.cache.invalidatePattern(CacheKeys.categoriesPattern());
    return updated;
  }

  async remove(id: number): Promise<void> {
    const cat = await this.repo.findById(id);
    if (!cat) throw new NotFoundError('Category');
    await this.repo.hardDelete(id);
    await this.cache.invalidatePattern(CacheKeys.categoriesPattern());
  }
}
