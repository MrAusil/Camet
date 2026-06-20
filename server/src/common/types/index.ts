// ─── Enums ───────────────────────────────────────────

export enum UserRole {
  STUDENT = 'student',
  FREELANCER = 'freelancer',
  CLIENT = 'client',
  FOUNDER = 'founder',
  AMBASSADOR = 'ambassador',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
  PENDING = 'pending',
}

export enum VerificationStatus {
  UNVERIFIED = 'unverified',
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

export enum CollegeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
}

export type Environment = 'development' | 'staging' | 'production';

// ─── Pagination ──────────────────────────────────────

export type SortOrder = 'asc' | 'desc';

export interface PaginationQuery {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// ─── Request Extensions ──────────────────────────────

export interface AuthenticatedUser {
  id: number;
  uuid: string;
  email: string;
  role: UserRole;
}

// ─── Generic Helpers ─────────────────────────────────

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
