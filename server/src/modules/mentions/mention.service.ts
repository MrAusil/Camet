import { prisma } from '../../common/database/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import { NotificationService } from '../notifications/notification.service.js';

const notifSvc = new NotificationService();

/** Regex patterns for mention parsing */
const MENTION_PATTERNS = {
  user: /@(\w+)/g,
  team: /@team/gi,
  founder: /@founder/gi,
  admin: /@admin/gi,
};

export class MentionService {
  /** Parse mentions from message content and create mention records + notifications */
  async processMessage(messageId: number, conversationId: number, senderId: number, content: string): Promise<void> {
    const mentions: { targetUserId: number; mentionType: string }[] = [];

    // Parse @username mentions
    const userMatches = content.matchAll(MENTION_PATTERNS.user);
    const usernames: string[] = [];
    for (const match of userMatches) {
      if (match[1] && !['team', 'founder', 'admin'].includes(match[1].toLowerCase())) {
        usernames.push(match[1]);
      }
    }

    if (usernames.length > 0) {
      const profiles = await prisma.profile.findMany({
        where: { username: { in: usernames } },
        select: { userId: true, username: true },
      });
      for (const profile of profiles) {
        if (profile.userId !== senderId) {
          mentions.push({ targetUserId: profile.userId, mentionType: 'user' });
        }
      }
    }

    // Parse @team — notify all participants in the conversation
    if (MENTION_PATTERNS.team.test(content)) {
      MENTION_PATTERNS.team.lastIndex = 0;
      const participants = await prisma.conversationParticipant.findMany({
        where: { conversationId, userId: { not: senderId } },
        select: { userId: true },
      });
      for (const p of participants) {
        if (!mentions.some((m) => m.targetUserId === p.userId)) {
          mentions.push({ targetUserId: p.userId, mentionType: 'team' });
        }
      }
    }

    // Parse @founder — notify founders in the conversation
    if (MENTION_PATTERNS.founder.test(content)) {
      MENTION_PATTERNS.founder.lastIndex = 0;
      const founders = await prisma.conversationParticipant.findMany({
        where: { conversationId, userId: { not: senderId }, user: { role: 'founder' } },
        select: { userId: true },
      });
      for (const f of founders) {
        if (!mentions.some((m) => m.targetUserId === f.userId)) {
          mentions.push({ targetUserId: f.userId, mentionType: 'founder' });
        }
      }
    }

    // Parse @admin — notify admins/moderators in the conversation
    if (MENTION_PATTERNS.admin.test(content)) {
      MENTION_PATTERNS.admin.lastIndex = 0;
      const admins = await prisma.conversationParticipant.findMany({
        where: { conversationId, userId: { not: senderId }, user: { role: { in: ['admin', 'moderator', 'super_admin'] } } },
        select: { userId: true },
      });
      for (const a of admins) {
        if (!mentions.some((m) => m.targetUserId === a.userId)) {
          mentions.push({ targetUserId: a.userId, mentionType: 'admin' });
        }
      }
    }

    if (mentions.length === 0) return;

    // Create mention records
    await prisma.mention.createMany({
      data: mentions.map((m) => ({ messageId, targetUserId: m.targetUserId, mentionType: m.mentionType })),
      skipDuplicates: true,
    });

    // Create notifications for each mention
    const senderProfile = await prisma.profile.findUnique({
      where: { userId: senderId }, select: { displayName: true, username: true },
    });
    const senderName = senderProfile?.displayName ?? senderProfile?.username ?? 'Someone';

    for (const m of mentions) {
      await notifSvc.create({
        userId: m.targetUserId,
        type: 'mention',
        priority: 'high',
        title: `${senderName} mentioned you`,
        body: content.length > 200 ? `${content.substring(0, 200)}...` : content,
        senderId,
        metadata: { messageId, conversationId, mentionType: m.mentionType },
      });
    }

    eventBus.emit(EventTypes.MENTION_CREATED, { messageId, mentionCount: mentions.length });
  }

  /** List mentions for a user */
  async listForUser(userId: number, page: number = 1, limit: number = 20, read?: boolean): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where = { targetUserId: userId, ...(read !== undefined ? { read } : {}) };
    const [mentions, total] = await Promise.all([
      prisma.mention.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          message: {
            select: {
              id: true, content: true, createdAt: true, conversationId: true,
              sender: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } },
            },
          },
        },
      }),
      prisma.mention.count({ where }),
    ]);
    return { data: mentions, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Mark mentions as read */
  async markRead(userId: number, mentionIds?: number[]): Promise<{ count: number }> {
    const where = mentionIds
      ? { id: { in: mentionIds }, targetUserId: userId }
      : { targetUserId: userId, read: false };
    const result = await prisma.mention.updateMany({ where, data: { read: true } });
    return { count: result.count };
  }
}
