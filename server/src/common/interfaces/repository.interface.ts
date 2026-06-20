import type { PaginationMeta, PaginationQuery } from '../types/index.js';

export interface IBaseRepository<T> {
  findById(id: number): Promise<T | null>;
  findByUuid(uuid: string): Promise<T | null>;
  findMany(query: PaginationQuery, where?: Record<string, unknown>): Promise<{
    data: T[];
    meta: PaginationMeta;
  }>;
  create(data: Partial<T>): Promise<T>;
  update(id: number, data: Partial<T>): Promise<T>;
  softDelete(id: number): Promise<T>;
  hardDelete(id: number): Promise<T>;
  count(where?: Record<string, unknown>): Promise<number>;
  exists(where: Record<string, unknown>): Promise<boolean>;
}
