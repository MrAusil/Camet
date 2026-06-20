import { ProfileRepository } from './profile.repository.js';
import { NotFoundError, ConflictError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import type { UpdateProfileInput } from '../../api/validators/index.js';

export class ProfileService {
  private profileRepository: ProfileRepository;
  private cacheService: CacheService;

  constructor() {
    this.profileRepository = new ProfileRepository();
    this.cacheService = new CacheService();
  }

  async findByUserId(userId: number): Promise<unknown> {
    const cached = await this.cacheService.get(CacheKeys.profile(userId));
    if (cached) return cached;

    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) throw new NotFoundError('Profile');

    await this.cacheService.set(CacheKeys.profile(userId), profile, CacheTTL.MEDIUM);
    return profile;
  }

  async findByUsername(username: string): Promise<unknown> {
    const cached = await this.cacheService.get(CacheKeys.profileByUsername(username));
    if (cached) return cached;

    const profile = await this.profileRepository.findByUsername(username);
    if (!profile) throw new NotFoundError('Profile', username);

    await this.cacheService.set(CacheKeys.profileByUsername(username), profile, CacheTTL.MEDIUM);
    return profile;
  }

  async update(userId: number, input: UpdateProfileInput): Promise<unknown> {
    // Check username uniqueness if being updated
    if (input.username) {
      const taken = await this.profileRepository.usernameExists(input.username, userId);
      if (taken) {
        throw new ConflictError('This username is already taken');
      }
    }

    const profile = await this.profileRepository.updateByUserId(userId, input);

    // Invalidate caches
    await this.cacheService.del(CacheKeys.profile(userId));
    if (profile.username) {
      await this.cacheService.del(CacheKeys.profileByUsername(profile.username));
    }
    await this.cacheService.invalidatePattern(CacheKeys.profilesPattern());

    return profile;
  }

  async search(params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    skills?: string[];
    collegeId?: number;
    search?: string;
  }): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const { data, total } = await this.profileRepository.search(params);
    const meta = PaginationHelper.buildMeta(
      { page: params.page, limit: params.limit },
      total,
    );
    return { data, meta };
  }
}
