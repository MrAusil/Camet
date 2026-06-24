// ─── Phase 1 Enums ───────────────────────────────────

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

// ─── Phase 2 Enums ───────────────────────────────────

export enum ServiceStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  PAUSED = 'paused',
  ARCHIVED = 'archived',
}

export enum PricingType {
  FIXED = 'fixed',
  HOURLY = 'hourly',
  CUSTOM = 'custom',
}

export enum ServiceVisibility {
  PUBLIC = 'public',
  CAMPUS_ONLY = 'campus_only',
  PRIVATE = 'private',
}

export enum OrderStatus {
  DRAFT = 'draft',
  PENDING_PAYMENT = 'pending_payment',
  ACTIVE = 'active',
  REVISION_REQUESTED = 'revision_requested',
  SUBMITTED = 'submitted',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DISPUTED = 'disputed',
  REFUNDED = 'refunded',
}

export enum DeliverableType {
  TEXT = 'text',
  FILE = 'file',
  LINK = 'link',
}

export enum ApplicationStatus {
  PENDING = 'pending',
  SHORTLISTED = 'shortlisted',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

export enum StartupStage {
  IDEA = 'idea',
  MVP = 'mvp',
  BETA = 'beta',
  LAUNCHED = 'launched',
  SCALING = 'scaling',
}

export enum StartupProjectStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

export enum BookmarkTargetType {
  SERVICE = 'service',
  PROFILE = 'profile',
  PROJECT = 'project',
  STARTUP = 'startup',
}

export enum CollectionVisibility {
  PUBLIC = 'public',
  PRIVATE = 'private',
  CAMPUS_ONLY = 'campus_only',
}

export enum FeedEventType {
  SERVICE_PUBLISHED = 'service_published',
  ORDER_COMPLETED = 'order_completed',
  REVIEW_RECEIVED = 'review_received',
  STARTUP_CREATED = 'startup_created',
  APPLICATION_SUBMITTED = 'application_submitted',
  ACHIEVEMENT_EARNED = 'achievement_earned',
}

export enum AnalyticsEventType {
  SERVICE_VIEW = 'service_view',
  PROFILE_VIEW = 'profile_view',
  SEARCH = 'search',
  CLICK = 'click',
  ORDER_PLACED = 'order_placed',
  APPLICATION_SENT = 'application_sent',
  BOOKMARK_ADDED = 'bookmark_added',
}

// ─── Phase 3 Enums ───────────────────────────────────

export enum ConversationTypeEnum {
  DIRECT = 'direct',
  GROUP = 'group',
  PROJECT = 'project',
  ORDER = 'order',
  STARTUP = 'startup',
  SYSTEM = 'system',
}

export enum ParticipantRoleEnum {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
  VIEWER = 'viewer',
}

export enum MessageTypeEnum {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  LINK = 'link',
  SYSTEM = 'system',
  ANNOUNCEMENT = 'announcement',
  MILESTONE = 'milestone',
  APPLICATION_UPDATE = 'application_update',
  ORDER_UPDATE = 'order_update',
}

export enum PresenceStatusEnum {
  ONLINE = 'online',
  OFFLINE = 'offline',
  IDLE = 'idle',
  BUSY = 'busy',
  DND = 'dnd',
  INVISIBLE = 'invisible',
}

export enum NotificationTypeEnum {
  MESSAGE_RECEIVED = 'message_received',
  ORDER_CREATED = 'order_created',
  ORDER_UPDATED = 'order_updated',
  ORDER_DELIVERED = 'order_delivered',
  REVIEW_RECEIVED = 'review_received',
  APPLICATION_SUBMITTED = 'application_submitted',
  APPLICATION_ACCEPTED = 'application_accepted',
  APPLICATION_REJECTED = 'application_rejected',
  STARTUP_INVITATION = 'startup_invitation',
  MENTION = 'mention',
  ACHIEVEMENT_EARNED = 'achievement_earned',
  REFERRAL_REWARD = 'referral_reward',
  SYSTEM_ANNOUNCEMENT = 'system_announcement',
  ADMIN_NOTIFICATION = 'admin_notification',
}

export enum NotificationPriorityEnum {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum LeadStageEnum {
  LEAD = 'lead',
  PROSPECT = 'prospect',
  CLIENT = 'client',
  INACTIVE = 'inactive',
}

export enum ReportStatusEnum {
  PENDING = 'pending',
  REVIEWING = 'reviewing',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

// ─── Common Types ────────────────────────────────────

export type Environment = 'development' | 'staging' | 'production';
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

export interface AuthenticatedUser {
  id: number;
  uuid: string;
  email: string;
  role: UserRole;
}

// Phase 3 — Socket types
export interface SocketUser {
  id: number;
  uuid: string;
  email: string;
  role: string;
}

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

