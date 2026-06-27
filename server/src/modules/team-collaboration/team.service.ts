import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError, ForbiddenError, ConflictError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

export class TeamService {
  /** Verify the user is a member of the startup project */
  private async requireTeamMember(projectId: number, userId: number): Promise<void> {
    const project = await prisma.startupProject.findFirst({ where: { id: projectId } });
    if (!project) throw new NotFoundError('Startup Project');

    // Owner always has access
    if (project.ownerId === userId) return;

    // Check if accepted team member via application
    const app = await prisma.startupApplication.findFirst({
      where: { projectId, userId, status: 'accepted' },
    });
    if (!app) throw new ForbiddenError('Only team members can access team channels');
  }

  /** Verify owner/founder access */
  private async requireOwner(projectId: number, userId: number): Promise<void> {
    const project = await prisma.startupProject.findFirst({ where: { id: projectId } });
    if (!project) throw new NotFoundError('Startup Project');
    if (project.ownerId !== userId) throw new ForbiddenError('Only the project owner can perform this action');
  }

  /** Create a team channel */
  async createChannel(projectId: number, userId: number, input: {
    name: string; channelType?: string; description?: string;
  }): Promise<unknown> {
    await this.requireOwner(projectId, userId);

    const existing = await prisma.teamChannel.findUnique({
      where: { projectId_name: { projectId, name: input.name } },
    });
    if (existing) throw new ConflictError('Channel with this name already exists');

    const channel = await prisma.teamChannel.create({
      data: {
        projectId, name: input.name, createdBy: userId,
        channelType: input.channelType ?? 'general',
        description: input.description,
      },
    });

    eventBus.emit(EventTypes.TEAM_CHANNEL_CREATED, { channelId: channel.id, projectId });
    return channel;
  }

  /** List channels for a startup project */
  async listChannels(projectId: number, userId: number): Promise<unknown[]> {
    await this.requireTeamMember(projectId, userId);
    return prisma.teamChannel.findMany({
      where: { projectId, archived: false },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { messages: true } } },
    });
  }

  /** Get a channel with recent messages */
  async getChannel(channelId: number, userId: number): Promise<unknown> {
    const channel = await prisma.teamChannel.findFirst({ where: { id: channelId } });
    if (!channel) throw new NotFoundError('Team Channel');
    await this.requireTeamMember(channel.projectId, userId);

    return prisma.teamChannel.findFirst({
      where: { id: channelId },
      include: {
        messages: {
          where: { deletedAt: null }, take: 50, orderBy: { createdAt: 'desc' },
          include: { sender: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
        },
        project: { select: { title: true, ownerId: true } },
      },
    });
  }

  /** Archive a channel */
  async archiveChannel(channelId: number, userId: number): Promise<void> {
    const channel = await prisma.teamChannel.findFirst({ where: { id: channelId } });
    if (!channel) throw new NotFoundError('Team Channel');
    await this.requireOwner(channel.projectId, userId);
    await prisma.teamChannel.update({ where: { id: channelId }, data: { archived: true } });
  }

  /** Send a team message */
  async sendMessage(channelId: number, senderId: number, input: {
    content: string; metadata?: Record<string, unknown>;
  }): Promise<unknown> {
    const channel = await prisma.teamChannel.findFirst({ where: { id: channelId, archived: false } });
    if (!channel) throw new NotFoundError('Team Channel');
    await this.requireTeamMember(channel.projectId, senderId);

    const message = await prisma.teamMessage.create({
      data: {
        channelId, senderId, content: input.content,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      },
      include: { sender: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
    });

    eventBus.emit(EventTypes.TEAM_MESSAGE_CREATED, { messageId: message.id, channelId, projectId: channel.projectId });
    return message;
  }

  /** List messages in a channel (paginated) */
  async listMessages(channelId: number, userId: number, page: number = 1, limit: number = 50): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const channel = await prisma.teamChannel.findFirst({ where: { id: channelId } });
    if (!channel) throw new NotFoundError('Team Channel');
    await this.requireTeamMember(channel.projectId, userId);

    const where: Prisma.TeamMessageWhereInput = { channelId, deletedAt: null };
    const [messages, total] = await Promise.all([
      prisma.teamMessage.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { sender: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
      }),
      prisma.teamMessage.count({ where }),
    ]);

    return { data: messages.reverse(), meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Delete a team message (soft delete) */
  async deleteMessage(messageId: number, userId: number): Promise<void> {
    const message = await prisma.teamMessage.findFirst({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Team Message');

    const channel = await prisma.teamChannel.findFirst({ where: { id: message.channelId } });
    if (!channel) throw new NotFoundError('Team Channel');

    const project = await prisma.startupProject.findFirst({ where: { id: channel.projectId } });
    // Allow sender or project owner to delete
    if (message.senderId !== userId && project?.ownerId !== userId) {
      throw new ForbiddenError('Only the sender or project owner can delete messages');
    }

    await prisma.teamMessage.update({ where: { id: messageId }, data: { deletedAt: new Date() } });
  }

  /** Toggle pin on a team message */
  async togglePin(messageId: number, userId: number): Promise<{ pinned: boolean }> {
    const message = await prisma.teamMessage.findFirst({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Team Message');

    const channel = await prisma.teamChannel.findFirst({ where: { id: message.channelId } });
    if (!channel) throw new NotFoundError('Team Channel');
    await this.requireOwner(channel.projectId, userId);

    await prisma.teamMessage.update({ where: { id: messageId }, data: { isPinned: !message.isPinned } });
    return { pinned: !message.isPinned };
  }
}
