import type { User } from '@prisma/client';
import { UserRepository } from './user.repository.js';
import { NotFoundError, ForbiddenError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { AuditLogger } from '../../common/logging/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import type { UpdateUserInput, ListUsersInput } from '../../api/validators/index.js';

// Sanitize user for API responses (remove passwordHash)
interface SafeUser {
  uuid: string;
  email: string;
  collegeEmail: string | null;
  role: string;
  status: string;
  isVerified: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  profile?: unknown;
}

function sanitizeUser(user: User & { profile?: unknown }): SafeUser {
  return {
    uuid: user.uuid,
    email: user.email,
    collegeEmail: user.collegeEmail,
    role: user.role,
    status: user.status,
    isVerified: user.isVerified,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    profile: 'profile' in user ? user.profile : undefined,
  };
}

export class UserService {
  private userRepository: UserRepository;
  private cacheService: CacheService;

  constructor() {
    this.userRepository = new UserRepository();
    this.cacheService = new CacheService();
  }

  async findByUuid(uuid: string): Promise<SafeUser> {
    const cached = await this.cacheService.get<SafeUser>(CacheKeys.userByUuid(uuid));
    if (cached) return cached;

    const user = await this.userRepository.findByUuidWithProfile(uuid);
    if (!user) throw new NotFoundError('User', uuid);

    const safeUser = sanitizeUser(user as User & { profile?: unknown });
    await this.cacheService.set(CacheKeys.userByUuid(uuid), safeUser, CacheTTL.MEDIUM);

    return safeUser;
  }

  async list(query: ListUsersInput): Promise<{ data: SafeUser[]; meta: PaginationMeta }> {
    const { data, total } = await this.userRepository.findManyFiltered({
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
      role: query.role,
      status: query.status,
      search: query.search,
    });

    const meta = PaginationHelper.buildMeta(
      { page: query.page, limit: query.limit },
      total,
    );

    return {
      data: data.map((u) => sanitizeUser(u as User & { profile?: unknown })),
      meta,
    };
  }

  async update(uuid: string, input: UpdateUserInput, requesterId: number): Promise<SafeUser> {
    const user = await this.userRepository.findByUuid(uuid);
    if (!user) throw new NotFoundError('User', uuid);

    // Prevent role escalation to super_admin
    if (input.role === 'super_admin') {
      throw new ForbiddenError('Cannot assign super_admin role through this endpoint');
    }

    const updated = await this.userRepository.update(user.id, input);

    // Log role changes
    if (input.role && input.role !== user.role) {
      AuditLogger.roleChange(user.id, user.role, input.role, requesterId);
    }

    // Invalidate cache
    await this.cacheService.del(CacheKeys.userByUuid(uuid));

    return sanitizeUser(updated);
  }

  async deactivate(uuid: string, requesterId: number): Promise<void> {
    const user = await this.userRepository.findByUuid(uuid);
    if (!user) throw new NotFoundError('User', uuid);

    await this.userRepository.softDelete(user.id);

    AuditLogger.resourceAccess('user.deactivated', requesterId, 'user', user.id);
    await this.cacheService.del(CacheKeys.userByUuid(uuid));
  }

  async getStats(): Promise<unknown> {
    return this.cacheService.getOrSet(
      'camet:stats:users',
      () => this.userRepository.getStats(),
      CacheTTL.SHORT,
    );
  }
}
