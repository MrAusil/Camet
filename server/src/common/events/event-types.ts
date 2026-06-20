export const EventTypes = {
  USER_REGISTERED: 'user.registered',
  USER_VERIFIED: 'user.verified',
  USER_LOGIN: 'user.login',
  USER_UPDATED: 'user.updated',
  USER_DEACTIVATED: 'user.deactivated',
  USER_ROLE_CHANGED: 'user.role_changed',

  PROFILE_UPDATED: 'profile.updated',

  COLLEGE_CREATED: 'college.created',
  COLLEGE_UPDATED: 'college.updated',
} as const;

export type EventType = (typeof EventTypes)[keyof typeof EventTypes];

export interface DomainEvent<T = unknown> {
  type: EventType;
  payload: T;
  timestamp: Date;
  userId?: number;
}
