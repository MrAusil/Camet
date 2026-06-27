import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { ForbiddenError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

/**
 * Message search service.
 * Uses PostgreSQL ILIKE for now. Architecture is ready for Elasticsearch swap.
 */
export class MessageSearchService {
  /** Search messages across user's conversations */
  async searchMessages(userId: number, query: string, filters: {
    conversationId?: number; senderId?: number; dateFrom?: string;
    dateTo?: string; messageType?: string; page?: number; limit?: number;
  } = {}): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;

    // Get user's conversation IDs
    const myConvs = await prisma.conversationParticipant.findMany({
      where: { userId },
      select: { conversationId: true },
    });
    const convIds = myConvs.map((c) => c.conversationId);

    const where: Prisma.MessageWhereInput = {
      conversationId: filters.conversationId ? filters.conversationId : { in: convIds },
      deletedAt: null,
      content: { contains: query, mode: 'insensitive' },
    };

    if (filters.conversationId) {
      // Verify participant
      if (!convIds.includes(filters.conversationId)) {
        throw new ForbiddenError('Not a participant of this conversation');
      }
    }
    if (filters.senderId) where.senderId = filters.senderId;
    if (filters.messageType) where.messageType = filters.messageType as Prisma.EnumMessageTypeFilter;
    if (filters.dateFrom || filters.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          sender: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } },
          conversation: { select: { id: true, type: true, title: true } },
        },
      }),
      prisma.message.count({ where }),
    ]);

    return { data: messages, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Search conversations by title or participant name */
  async searchConversations(userId: number, query: string, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const myConvs = await prisma.conversationParticipant.findMany({
      where: { userId },
      select: { conversationId: true },
    });
    const convIds = myConvs.map((c) => c.conversationId);

    const where: Prisma.ConversationWhereInput = {
      id: { in: convIds },
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { participants: { some: { user: { profile: { displayName: { contains: query, mode: 'insensitive' } } } } } },
      ],
    };

    const [conversations, total] = await Promise.all([
      prisma.conversation.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { lastMessageAt: 'desc' },
        include: {
          participants: { include: { user: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } } },
        },
      }),
      prisma.conversation.count({ where }),
    ]);

    return { data: conversations, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Search attachments */
  async searchAttachments(userId: number, query: string, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const myConvs = await prisma.conversationParticipant.findMany({
      where: { userId },
      select: { conversationId: true },
    });
    const convIds = myConvs.map((c) => c.conversationId);

    const where: Prisma.AttachmentWhereInput = {
      message: { conversationId: { in: convIds }, deletedAt: null },
      fileName: { contains: query, mode: 'insensitive' },
    };

    const [attachments, total] = await Promise.all([
      prisma.attachment.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          uploader: { select: { uuid: true, profile: { select: { displayName: true } } } },
          message: { select: { conversationId: true, conversation: { select: { title: true, type: true } } } },
        },
      }),
      prisma.attachment.count({ where }),
    ]);

    return { data: attachments, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }
}
