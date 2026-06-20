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
} as const;

// TTL durations in seconds
export const CacheTTL = {
  SHORT: 60, // 1 minute
  MEDIUM: 300, // 5 minutes
  LONG: 3600, // 1 hour
  DAY: 86400, // 24 hours
  WEEK: 604800, // 7 days
} as const;
