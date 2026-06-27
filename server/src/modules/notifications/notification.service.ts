import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import { RedisService } from '../../common/cache/index.js';
import { CacheKeys } from '../../common/cache/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

/** Notification delivery channel abstraction */
export interface NotificationChannel {
  send(notification: { userId: number; type: string; title: string; body: string; metadata?: unknown }): Promise<void>;
}

/** In-app notification channel (implemented) */
class InAppChannel implements NotificationChannel {
  async send(): Promise<void> {
    // In-app is handled by the create method itself — no extra action needed
  }
}

/** Email notification channel (stub, ready for implementation) */
class EmailChannel implements NotificationChannel {
  async send(): Promise<void> {
    // TODO: Integrate with email provider (SendGrid, SES, etc.)
  }
}

/** Push notification channel (stub) */
class PushChannel implements NotificationChannel {
  async send(): Promise<void> {
    // TODO: Integrate with push provider (FCM, APNs, etc.)
  }
}

/** SMS notification channel (stub) */
class SMSChannel implements NotificationChannel {
  async send(): Promise<void> {
    // TODO: Integrate with SMS provider (Twilio, etc.)
  }
}

/** Webhook notification channel (stub) */
class WebhookChannel implements NotificationChannel {
  async send(): Promise<void> {
    // TODO: Integrate with webhook delivery system
  }
}

export const NotificationChannels = {
  inApp: new InAppChannel(),
  email: new EmailChannel(),
  push: new PushChannel(),
  sms: new SMSChannel(),
  webhook: new WebhookChannel(),
};

interface NotificationSettings {
  quietHoursEnabled?: boolean;
  quietHoursStart?: string | null;
  quietHoursEnd?: string | null;
  quietHoursTimezone?: string | null;
  messageNotifications?: boolean;
  orderNotifications?: boolean;
  projectNotifications?: boolean;
  startupNotifications?: boolean;
}

export class NotificationService {
  private redis = RedisService.getInstance().client;

  /** Create a notification */
  async create(data: {
    userId: number; type: string; priority?: string; title: string; body: string;
    metadata?: Record<string, unknown>; actionUrl?: string; senderId?: number;
  }): Promise<unknown> {
    // Check user notification settings
    const settings = await this.getSettings(data.userId) as NotificationSettings | null;
    if (settings) {
      // Check quiet hours
      if (settings.quietHoursEnabled && this.isQuietHours(settings)) return null;
      // Check per-type settings
      if (data.type.startsWith('message_') && settings.messageNotifications === false) return null;
      if (data.type.startsWith('order_') && settings.orderNotifications === false) return null;
      if (data.type.startsWith('application_') && settings.projectNotifications === false) return null;
      if (data.type.startsWith('startup_') && settings.startupNotifications === false) return null;
    }

    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type as 'message_received' | 'order_created' | 'order_updated' | 'order_delivered' | 'review_received' | 'application_submitted' | 'application_accepted' | 'application_rejected' | 'startup_invitation' | 'mention' | 'achievement_earned' | 'referral_reward' | 'system_announcement' | 'admin_notification',
        priority: (data.priority ?? 'normal') as 'low' | 'normal' | 'high' | 'urgent',
        title: data.title,
        body: data.body,
        metadata: (data.metadata ?? {}) as Prisma.InputJsonValue,
        actionUrl: data.actionUrl,
        senderId: data.senderId,
      },
    });

    // Invalidate cached count
    await this.redis.del(CacheKeys.notificationCount(data.userId));

    eventBus.emit(EventTypes.NOTIFICATION_CREATED, { notificationId: (notification as { id: number }).id, userId: data.userId });
    return notification;
  }

  /** List notifications for a user */
  async list(userId: number, page: number = 1, limit: number = 20, type?: string): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.NotificationWhereInput = { userId };
    if (type) where.type = type as Prisma.EnumNotificationTypeFilter;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { sender: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
      }),
      prisma.notification.count({ where }),
    ]);

    return { data: notifications, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Mark a notification as read */
  async markRead(id: number, userId: number): Promise<void> {
    const notif = await prisma.notification.findFirst({ where: { id, userId } });
    if (!notif) throw new NotFoundError('Notification');
    await prisma.notification.update({ where: { id }, data: { read: true, readAt: new Date() } });
    await this.redis.del(CacheKeys.notificationCount(userId));
    eventBus.emit(EventTypes.NOTIFICATION_READ, { notificationId: id, userId });
  }

  /** Mark all as read */
  async markAllRead(userId: number): Promise<{ count: number }> {
    const result = await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true, readAt: new Date() },
    });
    await this.redis.del(CacheKeys.notificationCount(userId));
    return { count: result.count };
  }

  /** Delete a notification */
  async delete(id: number, userId: number): Promise<void> {
    const notif = await prisma.notification.findFirst({ where: { id, userId } });
    if (!notif) throw new NotFoundError('Notification');
    await prisma.notification.delete({ where: { id } });
    await this.redis.del(CacheKeys.notificationCount(userId));
  }

  /** Get unread count */
  async getUnreadCount(userId: number): Promise<number> {
    const cached = await this.redis.get(CacheKeys.notificationCount(userId));
    if (cached) return Number(cached);
    const count = await prisma.notification.count({ where: { userId, read: false } });
    await this.redis.setex(CacheKeys.notificationCount(userId), 120, String(count));
    return count;
  }

  /** Get or create notification settings */
  async getSettings(userId: number): Promise<unknown> {
    const cached = await this.redis.get(CacheKeys.notificationSettings(userId));
    if (cached) return JSON.parse(cached);

    let settings = await prisma.notificationSetting.findUnique({ where: { userId } });
    if (!settings) {
      settings = await prisma.notificationSetting.create({
        data: { user: { connect: { id: userId } } },
      });
    }
    await this.redis.setex(CacheKeys.notificationSettings(userId), 3600, JSON.stringify(settings));
    return settings;
  }

  /** Update notification settings */
  async updateSettings(userId: number, input: Record<string, unknown>): Promise<unknown> {
    const settings = await prisma.notificationSetting.upsert({
      where: { userId },
      update: input as Prisma.NotificationSettingUpdateInput,
      create: { user: { connect: { id: userId } }, ...input } as Prisma.NotificationSettingCreateInput,
    });
    await this.redis.del(CacheKeys.notificationSettings(userId));
    return settings;
  }

  /** Check if within quiet hours */
  private isQuietHours(settings: NotificationSettings): boolean {
    if (!settings.quietHoursStart || !settings.quietHoursEnd) return false;
    const now = new Date();
    const hours = now.getUTCHours();
    const minutes = now.getUTCMinutes();
    const current = hours * 60 + minutes;
    const [startH, startM] = settings.quietHoursStart.split(':').map(Number) as [number, number];
    const [endH, endM] = settings.quietHoursEnd.split(':').map(Number) as [number, number];
    const start = startH * 60 + startM;
    const end = endH * 60 + endM;
    if (start < end) return current >= start && current < end;
    return current >= start || current < end;
  }
}
