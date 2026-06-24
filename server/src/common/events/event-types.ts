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

  // Phase 3 — Messaging
  MESSAGE_CREATED: 'message.created',
  MESSAGE_UPDATED: 'message.updated',
  MESSAGE_DELETED: 'message.deleted',
  MESSAGE_REACTION_ADDED: 'message.reaction_added',
  MESSAGE_PINNED: 'message.pinned',

  // Phase 3 — Conversations
  CONVERSATION_CREATED: 'conversation.created',
  CONVERSATION_UPDATED: 'conversation.updated',
  CONVERSATION_ARCHIVED: 'conversation.archived',
  PARTICIPANT_ADDED: 'conversation.participant_added',
  PARTICIPANT_REMOVED: 'conversation.participant_removed',

  // Phase 3 — Notifications
  NOTIFICATION_CREATED: 'notification.created',
  NOTIFICATION_READ: 'notification.read',

  // Phase 3 — Presence
  USER_ONLINE: 'user.online',
  USER_OFFLINE: 'user.offline',
  USER_PRESENCE_CHANGED: 'user.presence_changed',

  // Phase 3 — Typing
  TYPING_STARTED: 'typing.started',
  TYPING_STOPPED: 'typing.stopped',

  // Phase 3 — Mentions
  MENTION_CREATED: 'mention.created',

  // Phase 3 — Teams
  TEAM_MESSAGE_CREATED: 'team.message_created',
  TEAM_CHANNEL_CREATED: 'team.channel_created',

  // Phase 3 — Moderation
  REPORT_CREATED: 'moderation.report_created',
  REPORT_RESOLVED: 'moderation.report_resolved',
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];

export interface DomainEvent<T = unknown> {
  type: EventType;
  payload: T;
  timestamp: Date;
  userId?: number;
}
