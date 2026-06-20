import type { College } from '@prisma/client';
import { CollegeRepository } from './college.repository.js';
import { NotFoundError, ConflictError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import type { CreateCollegeInput, UpdateCollegeInput, ListCollegesInput } from '../../api/validators/index.js';

export class CollegeService {
  private collegeRepository: CollegeRepository;
  private cacheService: CacheService;

  constructor() {
    this.collegeRepository = new CollegeRepository();
    this.cacheService = new CacheService();
  }

  async create(input: CreateCollegeInput): Promise<College> {
    // Check uniqueness
    const [slugExists, domainExists] = await Promise.all([
      this.collegeRepository.slugExists(input.slug),
      this.collegeRepository.domainExists(input.domain),
    ]);

    if (slugExists) throw new ConflictError('A college with this slug already exists');
    if (domainExists) throw new ConflictError('A college with this domain already exists');

    const college = await this.collegeRepository.create(input);
    await this.cacheService.invalidatePattern(CacheKeys.collegesPattern());

    return college as College;
  }

  async findBySlug(slug: string): Promise<College> {
    const cached = await this.cacheService.get<College>(CacheKeys.collegeBySlug(slug));
    if (cached) return cached;

    const college = await this.collegeRepository.findBySlug(slug);
    if (!college) throw new NotFoundError('College', slug);

    await this.cacheService.set(CacheKeys.collegeBySlug(slug), college, CacheTTL.LONG);
    return college;
  }

  async list(query: ListCollegesInput): Promise<{ data: College[]; meta: PaginationMeta }> {
    const { data, total } = await this.collegeRepository.findManyFiltered({
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      status: query.status,
      search: query.search,
    });

    const meta = PaginationHelper.buildMeta(
      { page: query.page, limit: query.limit },
      total,
    );

    return { data, meta };
  }

  async update(slug: string, input: UpdateCollegeInput): Promise<College> {
    const college = await this.collegeRepository.findBySlug(slug);
    if (!college) throw new NotFoundError('College', slug);

    // Check uniqueness for updated slug/domain
    if (input.slug && input.slug !== college.slug) {
      const exists = await this.collegeRepository.slugExists(input.slug, college.id);
      if (exists) throw new ConflictError('A college with this slug already exists');
    }
    if (input.domain && input.domain !== college.domain) {
      const exists = await this.collegeRepository.domainExists(input.domain, college.id);
      if (exists) throw new ConflictError('A college with this domain already exists');
    }

    const updated = await this.collegeRepository.update(college.id, input);

    // Invalidate caches
    await this.cacheService.del(CacheKeys.collegeBySlug(slug));
    if (input.slug && input.slug !== slug) {
      await this.cacheService.del(CacheKeys.collegeBySlug(input.slug));
    }

    return updated as College;
  }
}
