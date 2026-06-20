import type { PrismaClient } from '@prisma/client';
import { PaginationHelper } from '../utils/pagination.util.js';
import type { PaginationMeta, PaginationQuery, SortOrder } from '../types/index.js';
import { prisma } from './prisma.service.js';

export abstract class BaseRepository<T> {
  protected readonly prisma: PrismaClient;
  protected abstract readonly modelName: string;
  protected abstract readonly allowedSortFields: string[];

  constructor() {
    this.prisma = prisma;
  }

  // Get the Prisma delegate for the model dynamically
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected get model(): any {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any
    return (this.prisma as any)[this.modelName];
  }

  async findById(id: number): Promise<T | null> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.findFirst({ where: { id } });
  }

  async findByUuid(uuid: string): Promise<T | null> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.findFirst({ where: { uuid } });
  }

  async findMany(
    query: PaginationQuery,
    where: Record<string, unknown> = {},
  ): Promise<{ data: T[]; meta: PaginationMeta }> {
    const { skip, take } = PaginationHelper.getSkipTake(query);
    const orderBy = PaginationHelper.getOrderBy(query, this.allowedSortFields);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const [data, totalItems] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      this.model.findMany({
        where,
        skip,
        take,
        orderBy,
      }) as Promise<T[]>,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      this.model.count({ where }) as Promise<number>,
    ]);

    const meta = PaginationHelper.buildMeta(query, totalItems);
    return { data, meta };
  }

  async create(data: Record<string, unknown>): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.create({ data });
  }

  async update(id: number, data: Record<string, unknown>): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.update({ where: { id }, data });
  }

  async softDelete(id: number): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hardDelete(id: number): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.delete({ where: { id } });
  }

  async count(where: Record<string, unknown> = {}): Promise<number> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
    return this.model.count({ where });
  }

  async exists(where: Record<string, unknown>): Promise<boolean> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    const count = (await this.model.count({ where })) as number;
    return count > 0;
  }

  protected buildOrderBy(sortBy: string, sortOrder: SortOrder): Record<string, SortOrder> {
    const field = this.allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    return { [field]: sortOrder };
  }
}
