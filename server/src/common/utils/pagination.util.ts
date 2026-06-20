import type { PaginationMeta, PaginationQuery, SortOrder } from '../types/index.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export class PaginationHelper {
  static parseQuery(query: {
    page?: string | number;
    limit?: string | number;
    sortBy?: string;
    sortOrder?: string;
  }): PaginationQuery {
    const page = Math.max(1, Number(query.page) || DEFAULT_PAGE);
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || DEFAULT_LIMIT));
    const sortOrder: SortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    return {
      page,
      limit,
      sortBy: query.sortBy ?? 'createdAt',
      sortOrder,
    };
  }

  static getSkipTake(query: PaginationQuery): { skip: number; take: number } {
    return {
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    };
  }

  static buildMeta(
    query: PaginationQuery,
    totalItems: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(totalItems / query.limit);
    return {
      page: query.page,
      limit: query.limit,
      totalItems,
      totalPages,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1,
    };
  }

  static getOrderBy(
    query: PaginationQuery,
    allowedFields: string[],
  ): Record<string, SortOrder> {
    const field = query.sortBy && allowedFields.includes(query.sortBy)
      ? query.sortBy
      : 'createdAt';
    return { [field]: query.sortOrder ?? 'desc' };
  }
}
