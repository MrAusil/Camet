import { prisma } from '../../common/database/index.js';
import { RedisService } from '../../common/cache/index.js';
import { CacheKeys } from '../../common/cache/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';

export interface PresenceData {
  userId: number;
  status: string;
  customMessage?: string;
  lastSeenAt?: string;
  updatedAt: string;
}

export class PresenceService {
  private redis = RedisService.getInstance().client;

  /** Set user presence status (Redis + broadcast) */
  async setStatus(userId: number, status: string, customMessage?: string): Promise<PresenceData> {
    const now = new Date().toISOString();
    const data: PresenceData = { userId, status, customMessage, updatedAt: now };

    if (status === 'invisible') {
      // Appear offline to others
      const publicData = { ...data, status: 'offline' };
      await this.redis.setex(CacheKeys.userPresence(userId), 600, JSON.stringify(publicData));
    } else {
      await this.redis.setex(CacheKeys.userPresence(userId), 600, JSON.stringify(data));
    }

    // Persist to database
    await prisma.userPresence.upsert({
      where: { userId },
      update: { status: status as 'online' | 'offline' | 'idle' | 'busy' | 'dnd' | 'invisible', customMessage, lastSeenAt: status === 'offline' ? new Date() : undefined },
      create: { userId, status: status as 'online' | 'offline' | 'idle' | 'busy' | 'dnd' | 'invisible', customMessage },
    });

    eventBus.emit(EventTypes.USER_PRESENCE_CHANGED, { userId, status });
    return data;
  }

  /** Get presence for a single user */
  async getStatus(userId: number): Promise<PresenceData> {
    const cached = await this.redis.get(CacheKeys.userPresence(userId));
    if (cached) return JSON.parse(cached) as PresenceData;

    const dbPresence = await prisma.userPresence.findUnique({ where: { userId } });
    if (dbPresence) {
      const data: PresenceData = {
        userId: dbPresence.userId,
        status: dbPresence.status,
        customMessage: dbPresence.customMessage ?? undefined,
        lastSeenAt: dbPresence.lastSeenAt?.toISOString(),
        updatedAt: dbPresence.updatedAt.toISOString(),
      };
      return data;
    }

    return { userId, status: 'offline', updatedAt: new Date().toISOString() };
  }

  /** Get presence for multiple users */
  async getBulk(userIds: number[]): Promise<PresenceData[]> {
    const pipeline = this.redis.pipeline();
    for (const id of userIds) {
      pipeline.get(CacheKeys.userPresence(id));
    }
    const results = await pipeline.exec();

    const presences: PresenceData[] = [];
    for (let i = 0; i < userIds.length; i++) {
      const userId = userIds[i]!;
      const result = results?.[i];
      const cached = result?.[1] as string | null;
      if (cached) {
        presences.push(JSON.parse(cached) as PresenceData);
      } else {
        presences.push({ userId, status: 'offline', updatedAt: new Date().toISOString() });
      }
    }
    return presences;
  }

  /** Set user online (called on socket connect) */
  async goOnline(userId: number): Promise<void> {
    await this.setStatus(userId, 'online');
    eventBus.emit(EventTypes.USER_ONLINE, { userId });
  }

  /** Set user offline (called on socket disconnect) */
  async goOffline(userId: number): Promise<void> {
    await this.setStatus(userId, 'offline');
    eventBus.emit(EventTypes.USER_OFFLINE, { userId });
  }
}
