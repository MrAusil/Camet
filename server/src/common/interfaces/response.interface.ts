import type { PaginationMeta } from '../types/index.js';

export interface IErrorDetail {
  field?: string;
  message: string;
  code?: string;
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  meta?: PaginationMeta;
  errors?: IErrorDetail[];
  timestamp: string;
}
