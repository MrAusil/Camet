const PREFIX = 'camet';

export const CacheKeys = {
  // User
  user: (id: number): string => `${PREFIX}:user:${id}`,
  userByUuid: (uuid: string): string => `${PREFIX}:user:uuid:${uuid}`,
  userByEmail: (email: string): string => `${PREFIX}:user:email:${email}`,
  usersList: (page: number, limit: number): string => `${PREFIX}:users:list:${page}:${limit}`,
  usersPattern: (): string => `${PREFIX}:user*`,

  // Profile
  profile: (userId: number): string => `${PREFIX}:profile:user:${userId}`,
  profileByUsername: (username: string): string => `${PREFIX}:profile:username:${username}`,
  profilesPattern: (): string => `${PREFIX}:profile*`,

  // College
  college: (id: number): string => `${PREFIX}:college:${id}`,
  collegeBySlug: (slug: string): string => `${PREFIX}:college:slug:${slug}`,
  collegesList: (page: number, limit: number): string => `${PREFIX}:colleges:list:${page}:${limit}`,
  collegesPattern: (): string => `${PREFIX}:college*`,

  // Session
  session: (userId: number, tokenId: string): string => `${PREFIX}:session:${userId}:${tokenId}`,
  sessionsPattern: (userId: number): string => `${PREFIX}:session:${userId}:*`,

  // ─── Phase 2 ─────────────────────────────────────

  // Category
  category: (id: number): string => `${PREFIX}:category:${id}`,
  categoryBySlug: (slug: string): string => `${PREFIX}:category:slug:${slug}`,
  categoriesTree: (): string => `${PREFIX}:categories:tree`,
  categoriesPattern: (): string => `${PREFIX}:categor*`,

  // Skill
  skill: (id: number): string => `${PREFIX}:skill:${id}`,
  skillBySlug: (slug: string): string => `${PREFIX}:skill:slug:${slug}`,
  skillsList: (): string => `${PREFIX}:skills:list`,
  skillsAutocomplete: (prefix: string): string => `${PREFIX}:skills:ac:${prefix}`,
  skillsPattern: (): string => `${PREFIX}:skill*`,

  // Service
  service: (id: number): string => `${PREFIX}:service:${id}`,
  serviceBySlug: (slug: string): string => `${PREFIX}:service:slug:${slug}`,
  servicesByOwner: (ownerId: number): string => `${PREFIX}:services:owner:${ownerId}`,
  servicesPattern: (): string => `${PREFIX}:service*`,

  // Order
  order: (id: number): string => `${PREFIX}:order:${id}`,
  orderByUuid: (uuid: string): string => `${PREFIX}:order:uuid:${uuid}`,
  ordersPattern: (): string => `${PREFIX}:order*`,

  // Review
  reviewsByUser: (userId: number): string => `${PREFIX}:reviews:user:${userId}`,
  reviewsByService: (serviceId: number): string => `${PREFIX}:reviews:service:${serviceId}`,
  reviewsPattern: (): string => `${PREFIX}:review*`,

  // Reputation
  reputation: (userId: number): string => `${PREFIX}:reputation:${userId}`,

  // Bookmark
  bookmarkCheck: (userId: number, type: string, targetId: number): string =>
    `${PREFIX}:bookmark:${userId}:${type}:${targetId}`,

  // Collection
  collection: (id: number): string => `${PREFIX}:collection:${id}`,
  collectionsPattern: (): string => `${PREFIX}:collection*`,

  // Startup
  startup: (id: number): string => `${PREFIX}:startup:${id}`,
  startupsPattern: (): string => `${PREFIX}:startup*`,

  // Campus Hub
  campusHub: (slug: string): string => `${PREFIX}:campus:${slug}`,
  campusHubsPattern: (): string => `${PREFIX}:campus*`,

  // Discovery
  discoverFeed: (feed: string, page: number): string => `${PREFIX}:discover:${feed}:${page}`,
  discoverPattern: (): string => `${PREFIX}:discover*`,

  // Public Profile
  publicProfile: (username: string): string => `${PREFIX}:public:${username}`,
  publicProfilePattern: (): string => `${PREFIX}:public*`,

  // ─── Phase 3 ─────────────────────────────────────

  // Conversation
  conversation: (id: number): string => `${PREFIX}:conv:${id}`,
  conversationsByUser: (userId: number): string => `${PREFIX}:conv:user:${userId}`,
  conversationsPattern: (): string => `${PREFIX}:conv*`,

  // Messages
  unreadCount: (userId: number, convId: number): string => `${PREFIX}:unread:${userId}:${convId}`,
  totalUnread: (userId: number): string => `${PREFIX}:unread:total:${userId}`,

  // Presence
  userPresence: (userId: number): string => `${PREFIX}:presence:${userId}`,
  presencePattern: (): string => `${PREFIX}:presence*`,

  // Typing
  typing: (convId: number, userId: number): string => `${PREFIX}:typing:${convId}:${userId}`,

  // Notifications
  notificationCount: (userId: number): string => `${PREFIX}:notif:count:${userId}`,
  notificationSettings: (userId: number): string => `${PREFIX}:notif:settings:${userId}`,

  // Team
  teamChannel: (id: number): string => `${PREFIX}:team:channel:${id}`,
  teamChannelsPattern: (): string => `${PREFIX}:team*`,
} as const;

// TTL durations in seconds
export const CacheTTL = {
  SHORT: 60,       // 1 minute
  MEDIUM: 300,     // 5 minutes
  LONG: 3600,      // 1 hour
  DAY: 86400,      // 24 hours
  WEEK: 604800,    // 7 days
} as const;
