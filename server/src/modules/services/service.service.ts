import type { Service } from '@prisma/client';
import { ServiceRepository } from './service.repository.js';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../common/errors/index.js';
import { PaginationHelper, StringUtil } from '../../common/utils/index.js';
import { CacheService, CacheKeys, CacheTTL } from '../../common/cache/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['published'],
  published: ['paused', 'archived'],
  paused: ['published', 'archived'],
  archived: [],
};

export class ServiceService {
  private repo = new ServiceRepository();
  private cache = new CacheService();
  private events = eventBus;

  async browse(params: {
    page: number; limit: number; sortBy?: string; sortOrder?: 'asc' | 'desc';
    categoryId?: number; search?: string; tags?: string[];
    minPrice?: number; maxPrice?: number; minRating?: number;
    campusId?: number;
  }): Promise<{ data: Service[]; meta: PaginationMeta }> {
    const { data, total } = await this.repo.browse({ ...params, visibility: 'public' });
    const meta = PaginationHelper.buildMeta({ page: params.page, limit: params.limit }, total);
    return { data, meta };
  }

  async findBySlug(slug: string): Promise<unknown> {
    const cached = await this.cache.get(CacheKeys.serviceBySlug(slug));
    if (cached) return cached;

    const service = await this.repo.findBySlug(slug);
    if (!service) throw new NotFoundError('Service', slug);

    await this.cache.set(CacheKeys.serviceBySlug(slug), service, CacheTTL.MEDIUM);
    return service;
  }

  async findByOwner(ownerId: number, status?: string): Promise<Service[]> {
    return this.repo.findByOwnerId(ownerId, status);
  }

  async create(ownerId: number, input: {
    title: string; description: string; shortDescription?: string;
    categoryId?: number; pricingType?: string; visibility?: string;
    tags?: string[]; deliveryTime?: number; revisions?: number;
    skillIds?: number[];
  }): Promise<Service> {
    const baseSlug = StringUtil.slugify(input.title);
    let slug = baseSlug;
    let counter = 1;
    while (await this.repo.slugExists(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }

    const { skillIds, ...serviceData } = input;
    const service = await this.repo.create({ ...serviceData, ownerId, slug, status: 'draft' }) as Service;

    if (skillIds && skillIds.length > 0) {
      await this.repo.setSkills(service.id, skillIds);
    }

    this.events.emit(EventTypes.SERVICE_CREATED, { serviceId: service.id, ownerId });
    return service;
  }

  async update(id: number, userId: number, input: Record<string, unknown>): Promise<Service> {
    const service = await this.repo.findById(id);
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the service owner can edit');

    const { skillIds, ...updateData } = input as Record<string, unknown> & { skillIds?: number[] };

    if (updateData.title && updateData.title !== service.title) {
      const baseSlug = StringUtil.slugify(updateData.title as string);
      let slug = baseSlug;
      let counter = 1;
      while (await this.repo.slugExists(slug, id)) {
        slug = `${baseSlug}-${counter++}`;
      }
      updateData.slug = slug;
    }

    const updated = await this.repo.update(id, updateData) as Service;

    if (skillIds) {
      await this.repo.setSkills(id, skillIds);
    }

    await this.cache.del(CacheKeys.serviceBySlug(service.slug));
    this.events.emit(EventTypes.SERVICE_UPDATED, { serviceId: id });
    return updated;
  }

  async transition(id: number, userId: number, targetStatus: string): Promise<Service> {
    const service = await this.repo.findById(id);
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the service owner can change status');

    const allowed = VALID_TRANSITIONS[service.status] ?? [];
    if (!allowed.includes(targetStatus)) {
      throw new BadRequestError(`Cannot transition from '${service.status}' to '${targetStatus}'`);
    }

    const data: Record<string, unknown> = { status: targetStatus };
    if (targetStatus === 'published' && !service.publishedAt) {
      data.publishedAt = new Date();
    }

    const updated = await this.repo.update(id, data) as Service;
    await this.cache.del(CacheKeys.serviceBySlug(service.slug));

    const eventMap: Record<string, string> = {
      published: EventTypes.SERVICE_PUBLISHED,
      paused: EventTypes.SERVICE_PAUSED,
      archived: EventTypes.SERVICE_ARCHIVED,
    };
    if (eventMap[targetStatus]) {
      this.events.emit(eventMap[targetStatus] as EventType, { serviceId: id, userId });
    }

    return updated;
  }

  async trackView(id: number): Promise<void> {
    await this.repo.incrementViews(id);
  }
}
