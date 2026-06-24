import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import { RedisService } from '../../common/cache/index.js';
import { CacheKeys } from '../../common/cache/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

export class MessageService {
  private redis = RedisService.getInstance().client;

  /** Verify user is participant, return participant record */
  private async requireParticipant(conversationId: number, userId: number) {
    const p = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!p) throw new ForbiddenError('Not a participant of this conversation');
    if (p.role === 'viewer') throw new ForbiddenError('Viewers cannot send messages');
    return p;
  }

  /** Send a message */
  async send(conversationId: number, senderId: number, input: {
    content: string; messageType?: string; replyToId?: number; threadId?: number;
    metadata?: Record<string, unknown>; attachmentIds?: number[];
  }): Promise<unknown> {
    await this.requireParticipant(conversationId, senderId);

    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.message.create({
        data: {
          conversationId, senderId,
          content: input.content,
          messageType: (input.messageType ?? 'text') as 'text' | 'image' | 'file' | 'link' | 'system' | 'announcement' | 'milestone' | 'application_update' | 'order_update',
          replyToId: input.replyToId, threadId: input.threadId,
          metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
        },
        include: {
          sender: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
          replyTo: { select: { id: true, content: true, sender: { select: { profile: { select: { displayName: true } } } } } },
        },
      });

      // Link attachments if any
      if (input.attachmentIds && input.attachmentIds.length > 0) {
        await tx.attachment.updateMany({
          where: { id: { in: input.attachmentIds }, uploadedBy: senderId },
          data: { messageId: msg.id },
        });
      }

      // Update conversation's lastMessageAt
      await tx.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      });

      return msg;
    });

    // Increment unread counts for other participants
    await this.incrementUnreadCounts(conversationId, senderId);

    eventBus.emit(EventTypes.MESSAGE_CREATED, { messageId: (message as { id: number }).id, conversationId, senderId });
    return message;
  }

  /** Edit a message */
  async edit(messageId: number, userId: number, content: string): Promise<unknown> {
    const message = await prisma.message.findFirst({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Message');
    if (message.senderId !== userId) throw new ForbiddenError('Only the sender can edit');
    if (message.deletedAt) throw new BadRequestError('Cannot edit a deleted message');

    const updated = await prisma.message.update({
      where: { id: messageId },
      data: { content, edited: true, editedAt: new Date() },
      include: { sender: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } },
    });

    eventBus.emit(EventTypes.MESSAGE_UPDATED, { messageId, conversationId: message.conversationId });
    return updated;
  }

  /** Soft-delete a message */
  async delete(messageId: number, userId: number): Promise<void> {
    const message = await prisma.message.findFirst({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Message');
    if (message.senderId !== userId) throw new ForbiddenError('Only the sender can delete');

    await prisma.message.update({ where: { id: messageId }, data: { deletedAt: new Date() } });
    eventBus.emit(EventTypes.MESSAGE_DELETED, { messageId, conversationId: message.conversationId });
  }

  /** Add reaction */
  async react(messageId: number, userId: number, emoji: string): Promise<unknown> {
    const message = await prisma.message.findFirst({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Message');
    await this.requireParticipant(message.conversationId, userId);

    const existing = await prisma.messageReaction.findUnique({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
    });
    if (existing) {
      await prisma.messageReaction.delete({ where: { id: existing.id } });
      return { action: 'removed', emoji };
    }

    const reaction = await prisma.messageReaction.create({
      data: { messageId, userId, emoji },
      include: { user: { select: { profile: { select: { displayName: true, avatar: true } } } } },
    });
    eventBus.emit(EventTypes.MESSAGE_REACTION_ADDED, { messageId, userId, emoji });
    return { action: 'added', reaction };
  }

  /** Pin a message */
  async pin(conversationId: number, messageId: number, userId: number): Promise<unknown> {
    const participant = await this.requireParticipant(conversationId, userId);
    if (!['owner', 'admin'].includes(participant.role)) throw new ForbiddenError('Only owners/admins can pin messages');

    const existing = await prisma.messagePin.findUnique({
      where: { conversationId_messageId: { conversationId, messageId } },
    });
    if (existing) {
      await prisma.messagePin.delete({ where: { id: existing.id } });
      return { action: 'unpinned' };
    }

    const pin = await prisma.messagePin.create({
      data: { conversationId, messageId, pinnedBy: userId },
      include: { message: { select: { content: true, sender: { select: { profile: { select: { displayName: true } } } } } } },
    });
    eventBus.emit(EventTypes.MESSAGE_PINNED, { conversationId, messageId });
    return { action: 'pinned', pin };
  }

  /** Get pinned messages */
  async getPins(conversationId: number, userId: number): Promise<unknown[]> {
    await this.requireParticipant(conversationId, userId);
    return prisma.messagePin.findMany({
      where: { conversationId },
      include: { message: { include: { sender: { select: { profile: { select: { displayName: true, avatar: true } } } } } } },
      orderBy: { pinnedAt: 'desc' },
    });
  }

  /** List messages in a conversation */
  async list(conversationId: number, userId: number, page: number = 1, limit: number = 50): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    await this.requireParticipant(conversationId, userId);

    const where: Prisma.MessageWhereInput = { conversationId, deletedAt: null };
    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          sender: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
          replyTo: { select: { id: true, content: true, sender: { select: { profile: { select: { displayName: true } } } } } },
          reactions: { include: { user: { select: { profile: { select: { displayName: true, avatar: true } } } } } },
          attachments: { select: { id: true, uuid: true, fileName: true, mimeType: true, size: true, url: true } },
          _count: { select: { threadMessages: true } },
        },
      }),
      prisma.message.count({ where }),
    ]);

    return { data: messages.reverse(), meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Mark conversation as read */
  async markRead(conversationId: number, userId: number): Promise<void> {
    await prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date() },
    });
    // Reset unread count in Redis
    await this.redis.del(CacheKeys.unreadCount(userId, conversationId));
    // Recalculate total
    await this.redis.del(CacheKeys.totalUnread(userId));
  }

  /** Get unread count for a user across all conversations */
  async getUnreadCounts(userId: number): Promise<{ total: number; conversations: { conversationId: number; count: number }[] }> {
    const cached = await this.redis.get(CacheKeys.totalUnread(userId));
    if (cached) return JSON.parse(cached) as { total: number; conversations: { conversationId: number; count: number }[] };

    const participants = await prisma.conversationParticipant.findMany({
      where: { userId, archived: false },
      select: { conversationId: true, lastReadAt: true },
    });

    const conversations: { conversationId: number; count: number }[] = [];
    let total = 0;

    for (const p of participants) {
      const count = await prisma.message.count({
        where: {
          conversationId: p.conversationId,
          senderId: { not: userId },
          deletedAt: null,
          createdAt: p.lastReadAt ? { gt: p.lastReadAt } : undefined,
        },
      });
      if (count > 0) {
        conversations.push({ conversationId: p.conversationId, count });
        total += count;
      }
    }

    const result = { total, conversations };
    await this.redis.setex(CacheKeys.totalUnread(userId), 60, JSON.stringify(result));
    return result;
  }

  /** Increment unread counts for all participants except sender */
  private async incrementUnreadCounts(conversationId: number, senderId: number): Promise<void> {
    const participants = await prisma.conversationParticipant.findMany({
      where: { conversationId, userId: { not: senderId }, archived: false, muted: false },
      select: { userId: true },
    });
    for (const p of participants) {
      await this.redis.incr(CacheKeys.unreadCount(p.userId, conversationId));
      await this.redis.del(CacheKeys.totalUnread(p.userId));
    }
  }

  /** Forward a message to another conversation */
  async forward(messageId: number, userId: number, targetConversationId: number): Promise<unknown> {
    const original = await prisma.message.findFirst({ where: { id: messageId, deletedAt: null } });
    if (!original) throw new NotFoundError('Message');
    await this.requireParticipant(original.conversationId, userId);
    await this.requireParticipant(targetConversationId, userId);

    return this.send(targetConversationId, userId, {
      content: original.content,
      messageType: original.messageType,
      metadata: { forwarded: true, originalMessageId: messageId } as Record<string, unknown>,
    });
  }
}
