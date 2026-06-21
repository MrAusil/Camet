import type { Skill } from '@prisma/client';
import { SkillRepository } from './skill.repository.js';
import { NotFoundError, ConflictError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

export class SkillService {
  private repo = new SkillRepository();
  private cache = new CacheService();

  async search(params: { search?: string; category?: string; page: number; limit: number }): Promise<{ data: Skill[]; meta: PaginationMeta }> {
    const { data, total } = await this.repo.search(params);
    const meta = PaginationHelper.buildMeta({ page: params.page, limit: params.limit }, total);
    return { data, meta };
  }

  async autocomplete(prefix: string): Promise<Skill[]> {
    const cached = await this.cache.get<Skill[]>(CacheKeys.skillsAutocomplete(prefix.toLowerCase()));
    if (cached) return cached;

    const skills = await this.repo.autocomplete(prefix);
    await this.cache.set(CacheKeys.skillsAutocomplete(prefix.toLowerCase()), skills, CacheTTL.MEDIUM);
    return skills;
  }

  async create(input: { name: string; slug: string; category?: string }): Promise<Skill> {
    const nameExists = await this.repo.nameExists(input.name);
    if (nameExists) throw new ConflictError('A skill with this name already exists');

    const slugExists = await this.repo.slugExists(input.slug);
    if (slugExists) throw new ConflictError('A skill with this slug already exists');

    const skill = await this.repo.create(input) as Skill;
    await this.cache.invalidatePattern(CacheKeys.skillsPattern());
    return skill;
  }

  async update(id: number, input: Record<string, unknown>): Promise<Skill> {
    const skill = await this.repo.findById(id);
    if (!skill) throw new NotFoundError('Skill');

    if (input.name && input.name !== skill.name) {
      const exists = await this.repo.nameExists(input.name as string, id);
      if (exists) throw new ConflictError('A skill with this name already exists');
    }

    const updated = await this.repo.update(id, input) as Skill;
    await this.cache.invalidatePattern(CacheKeys.skillsPattern());
    return updated;
  }

  async remove(id: number): Promise<void> {
    const skill = await this.repo.findById(id);
    if (!skill) throw new NotFoundError('Skill');
    await this.repo.hardDelete(id);
    await this.cache.invalidatePattern(CacheKeys.skillsPattern());
  }
}
