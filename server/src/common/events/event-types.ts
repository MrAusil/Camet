export const EventTypes = {
  // Phase 1
  USER_REGISTERED: 'user.registered',
  USER_VERIFIED: 'user.verified',
  USER_LOGIN: 'user.login',
  USER_UPDATED: 'user.updated',
  USER_DEACTIVATED: 'user.deactivated',
  USER_ROLE_CHANGED: 'user.role_changed',
  PROFILE_UPDATED: 'profile.updated',
  COLLEGE_CREATED: 'college.created',
  COLLEGE_UPDATED: 'college.updated',

  // Phase 2 — Services
  SERVICE_CREATED: 'service.created',
  SERVICE_PUBLISHED: 'service.published',
  SERVICE_UPDATED: 'service.updated',
  SERVICE_PAUSED: 'service.paused',
  SERVICE_ARCHIVED: 'service.archived',

  // Phase 2 — Orders
  ORDER_CREATED: 'order.created',
  ORDER_PAID: 'order.paid',
  ORDER_DELIVERED: 'order.delivered',
  ORDER_REVISION_REQUESTED: 'order.revision_requested',
  ORDER_COMPLETED: 'order.completed',
  ORDER_CANCELLED: 'order.cancelled',
  ORDER_DISPUTED: 'order.disputed',

  // Phase 2 — Reviews
  REVIEW_CREATED: 'review.created',

  // Phase 2 — Startups
  STARTUP_CREATED: 'startup.created',
  STARTUP_UPDATED: 'startup.updated',

  // Phase 2 — Applications
  APPLICATION_SUBMITTED: 'application.submitted',
  APPLICATION_STATUS_CHANGED: 'application.status_changed',

  // Phase 2 — Bookmarks
  BOOKMARK_ADDED: 'bookmark.added',
  BOOKMARK_REMOVED: 'bookmark.removed',

  // Phase 2 — Feed
  FEED_ITEM_CREATED: 'feed.item_created',
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];

export interface DomainEvent<T = unknown> {
  type: EventType;
  payload: T;
  timestamp: Date;
  userId?: number;
}
