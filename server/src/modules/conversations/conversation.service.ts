import { prisma } from '../../common/database/index.js';
import { NotFoundError, ForbiddenError, BadRequestError, ConflictError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import type { Prisma } from '@prisma/client';

export class ConversationService {
  /** Create a direct (1-to-1) conversation — deduplicates */
  async createDirect(creatorId: number, targetUserId: number): Promise<unknown> {
    if (creatorId === targetUserId) throw new BadRequestError('Cannot create conversation with yourself');

    // Check for existing direct conversation
    const existing = await prisma.conversationParticipant.findMany({
      where: { userId: { in: [creatorId, targetUserId] }, conversation: { type: 'direct', status: 'active' } },
      select: { conversationId: true },
    });
    const convIds = existing.map((p) => p.conversationId);
    if (convIds.length > 0) {
      const dupes = convIds.filter((id, _, arr) => arr.filter((x) => x === id).length >= 2);
      if (dupes.length > 0) {
        const conv = await prisma.conversation.findFirst({ where: { id: dupes[0] }, include: { participants: { include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } } } } });
        return conv;
      }
    }

    const conv = await prisma.$transaction(async (tx) => {
      const created = await tx.conversation.create({
        data: { type: 'direct', createdBy: creatorId },
      });
      await tx.conversationParticipant.createMany({
        data: [
          { conversationId: created.id, userId: creatorId, role: 'owner' },
          { conversationId: created.id, userId: targetUserId, role: 'member' },
        ],
      });
      return tx.conversation.findFirst({ where: { id: created.id }, include: { participants: { include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } } } } });
    });

    eventBus.emit(EventTypes.CONVERSATION_CREATED, { conversationId: conv?.id, type: 'direct' });
    return conv;
  }

  /** Create a group conversation */
  async createGroup(creatorId: number, input: { title: string; description?: string; participantIds: number[] }): Promise<unknown> {
    const allIds = [...new Set([creatorId, ...input.participantIds])];
    const conv = await prisma.$transaction(async (tx) => {
      const created = await tx.conversation.create({
        data: { type: 'group', title: input.title, description: input.description, createdBy: creatorId },
      });
      await tx.conversationParticipant.createMany({
        data: allIds.map((userId) => ({
          conversationId: created.id, userId,
          role: userId === creatorId ? 'owner' as const : 'member' as const,
        })),
      });
      return tx.conversation.findFirst({ where: { id: created.id }, include: { participants: { include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } } } } });
    });

    eventBus.emit(EventTypes.CONVERSATION_CREATED, { conversationId: conv?.id, type: 'group' });
    return conv;
  }

  /** Create a context conversation (order, project, startup) */
  async createContext(creatorId: number, input: { type: 'order' | 'project' | 'startup'; contextId: number; title?: string; participantIds: number[] }): Promise<unknown> {
    // Dedup by context
    const existing = await prisma.conversation.findFirst({
      where: { type: input.type, contextType: input.type, contextId: input.contextId, status: 'active' },
    });
    if (existing) return existing;

    const allIds = [...new Set([creatorId, ...input.participantIds])];
    const conv = await prisma.$transaction(async (tx) => {
      const created = await tx.conversation.create({
        data: { type: input.type, title: input.title, createdBy: creatorId, contextType: input.type, contextId: input.contextId },
      });
      await tx.conversationParticipant.createMany({
        data: allIds.map((userId) => ({
          conversationId: created.id, userId,
          role: userId === creatorId ? 'owner' as const : 'member' as const,
        })),
      });
      return created;
    });

    eventBus.emit(EventTypes.CONVERSATION_CREATED, { conversationId: conv.id, type: input.type });
    return conv;
  }

  /** List conversations for a user */
  async listForUser(userId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.ConversationParticipantWhereInput = { userId, archived: false };
    const [participants, total] = await Promise.all([
      prisma.conversationParticipant.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { conversation: { lastMessageAt: 'desc' } },
        include: {
          conversation: {
            include: {
              participants: { include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } } },
              messages: { take: 1, orderBy: { createdAt: 'desc' }, where: { deletedAt: null }, select: { content: true, messageType: true, createdAt: true, sender: { select: { profile: { select: { displayName: true } } } } } },
            },
          },
        },
      }),
      prisma.conversationParticipant.count({ where }),
    ]);

    return { data: participants.map((p) => ({ ...p.conversation, myRole: p.role, muted: p.muted, pinned: p.pinned })), meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Get a single conversation with full details */
  async findById(conversationId: number, userId: number): Promise<unknown> {
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) throw new ForbiddenError('Not a participant of this conversation');

    return prisma.conversation.findFirst({
      where: { id: conversationId },
      include: {
        participants: { include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } } },
      },
    });
  }

  /** Archive/unarchive a conversation for a user */
  async toggleArchive(conversationId: number, userId: number): Promise<{ archived: boolean }> {
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) throw new ForbiddenError('Not a participant');
    await prisma.conversationParticipant.update({
      where: { id: participant.id }, data: { archived: !participant.archived },
    });
    return { archived: !participant.archived };
  }

  /** Mute/unmute a conversation */
  async toggleMute(conversationId: number, userId: number): Promise<{ muted: boolean }> {
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) throw new ForbiddenError('Not a participant');
    await prisma.conversationParticipant.update({
      where: { id: participant.id }, data: { muted: !participant.muted },
    });
    return { muted: !participant.muted };
  }

  /** Pin/unpin a conversation */
  async togglePin(conversationId: number, userId: number): Promise<{ pinned: boolean }> {
    const participant = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!participant) throw new ForbiddenError('Not a participant');
    await prisma.conversationParticipant.update({
      where: { id: participant.id }, data: { pinned: !participant.pinned },
    });
    return { pinned: !participant.pinned };
  }
}

export class ParticipantService {
  /** Add participant to group conversation */
  async add(conversationId: number, requesterId: number, userId: number): Promise<unknown> {
    const conv = await prisma.conversation.findFirst({ where: { id: conversationId } });
    if (!conv) throw new NotFoundError('Conversation');
    if (conv.type === 'direct') throw new BadRequestError('Cannot add participants to a direct conversation');

    const requester = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: requesterId } },
    });
    if (!requester || !['owner', 'admin'].includes(requester.role)) throw new ForbiddenError('Only owners/admins can add participants');

    const existing = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (existing) throw new ConflictError('User is already a participant');

    const participant = await prisma.conversationParticipant.create({
      data: { conversationId, userId, role: 'member' },
      include: { user: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } } },
    });

    eventBus.emit(EventTypes.PARTICIPANT_ADDED, { conversationId, userId });
    return participant;
  }

  /** Remove participant from group conversation */
  async remove(conversationId: number, requesterId: number, userId: number): Promise<void> {
    const conv = await prisma.conversation.findFirst({ where: { id: conversationId } });
    if (!conv) throw new NotFoundError('Conversation');
    if (conv.type === 'direct') throw new BadRequestError('Cannot remove participants from a direct conversation');

    const requester = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: requesterId } },
    });
    // Allow self-removal or admin/owner removal
    const isSelf = requesterId === userId;
    if (!isSelf && (!requester || !['owner', 'admin'].includes(requester.role))) {
      throw new ForbiddenError('Only owners/admins can remove participants');
    }

    await prisma.conversationParticipant.delete({
      where: { conversationId_userId: { conversationId, userId } },
    });

    eventBus.emit(EventTypes.PARTICIPANT_REMOVED, { conversationId, userId });
  }

  /** Update participant role */
  async updateRole(conversationId: number, requesterId: number, userId: number, role: string): Promise<unknown> {
    const requester = await prisma.conversationParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: requesterId } },
    });
    if (!requester || requester.role !== 'owner') throw new ForbiddenError('Only the owner can change roles');

    return prisma.conversationParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { role: role as 'admin' | 'member' | 'viewer' },
    });
  }
}
