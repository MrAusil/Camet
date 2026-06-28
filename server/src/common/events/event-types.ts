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

  // Phase 4 — Wallet
  WALLET_CREATED: 'wallet.created',
  WALLET_CREDITED: 'wallet.credited',
  WALLET_DEBITED: 'wallet.debited',
  WALLET_HELD: 'wallet.held',
  WALLET_RELEASED: 'wallet.released',

  // Phase 4 — Escrow
  ESCROW_CREATED: 'escrow.created',
  ESCROW_FUNDED: 'escrow.funded',
  ESCROW_LOCKED: 'escrow.locked',
  ESCROW_RELEASED: 'escrow.released',
  ESCROW_PARTIALLY_RELEASED: 'escrow.partially_released',
  ESCROW_REFUNDED: 'escrow.refunded',
  ESCROW_DISPUTED: 'escrow.disputed',
  ESCROW_EXPIRED: 'escrow.expired',

  // Phase 4 — Payment
  PAYMENT_INITIATED: 'payment.initiated',
  PAYMENT_SUCCESS: 'payment.success',
  PAYMENT_FAILED: 'payment.failed',
  PAYMENT_REFUNDED: 'payment.refunded',

  // Phase 4 — Payout
  PAYOUT_REQUESTED: 'payout.requested',
  PAYOUT_APPROVED: 'payout.approved',
  PAYOUT_PROCESSING: 'payout.processing',
  PAYOUT_COMPLETED: 'payout.completed',
  PAYOUT_REJECTED: 'payout.rejected',
  PAYOUT_FAILED: 'payout.failed',

  // Phase 4 — Subscription
  SUBSCRIPTION_CREATED: 'subscription.created',
  SUBSCRIPTION_UPGRADED: 'subscription.upgraded',
  SUBSCRIPTION_DOWNGRADED: 'subscription.downgraded',
  SUBSCRIPTION_CANCELLED: 'subscription.cancelled',
  SUBSCRIPTION_RENEWED: 'subscription.renewed',
  SUBSCRIPTION_EXPIRED: 'subscription.expired',

  // Phase 4 — Boost
  BOOST_CREATED: 'boost.created',
  BOOST_ACTIVATED: 'boost.activated',
  BOOST_PAUSED: 'boost.paused',
  BOOST_COMPLETED: 'boost.completed',
  BOOST_CANCELLED: 'boost.cancelled',

  // Phase 4 — Referral
  REFERRAL_CREATED: 'referral.created',
  REFERRAL_CLICKED: 'referral.clicked',
  REFERRAL_REGISTERED: 'referral.registered',
  REFERRAL_CONVERTED: 'referral.converted',
  REFERRAL_REWARDED: 'referral.rewarded',

  // Phase 4 — Dispute
  DISPUTE_OPENED: 'dispute.opened',
  DISPUTE_EVIDENCE_SUBMITTED: 'dispute.evidence_submitted',
  DISPUTE_ESCALATED: 'dispute.escalated',
  DISPUTE_RESOLVED: 'dispute.resolved',
  DISPUTE_CLOSED: 'dispute.closed',

  // Phase 4 — Invoice
  INVOICE_CREATED: 'invoice.created',
  INVOICE_ISSUED: 'invoice.issued',
  INVOICE_PAID: 'invoice.paid',

  // Phase 4 — Fraud
  FRAUD_EVENT_DETECTED: 'fraud.event_detected',
  FRAUD_EVENT_RESOLVED: 'fraud.event_resolved',

  // Phase 4 — Revenue
  REVENUE_SNAPSHOT_CREATED: 'revenue.snapshot_created',
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];

export interface DomainEvent<T = unknown> {
  type: EventType;
  payload: T;
  timestamp: Date;
  userId?: number;
}
