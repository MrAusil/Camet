import { prisma } from '../../common/database/index.js';
import { NotFoundError, ForbiddenError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

export class StartupService {
  private events = eventBus;

  async create(ownerId: number, input: {
    title: string; description: string; vision?: string;
    stage?: string; visibility?: string; teamSize?: number;
    positions?: unknown[]; campusId?: number; skillIds?: number[];
  }): Promise<unknown> {
    const { skillIds, ...data } = input;
    const startup = await prisma.startupProject.create({
      data: {
        ...data, ownerId,
        stage: (data.stage ?? 'idea') as 'idea' | 'mvp' | 'beta' | 'launched' | 'scaling',
        visibility: (data.visibility ?? 'public') as 'public' | 'campus_only' | 'private',
        positions: JSON.stringify(data.positions ?? []),
      },
    });

    if (skillIds && skillIds.length > 0) {
      await prisma.$transaction(
        skillIds.map((skillId) =>
          prisma.startupSkill.create({ data: { projectId: startup.id, skillId } }),
        ),
      );
    }

    this.events.emit(EventTypes.STARTUP_CREATED, { startupId: startup.id, ownerId });
    return startup;
  }

  async browse(params: { page: number; limit: number; stage?: string; search?: string; campusId?: number }): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Record<string, unknown> = { status: 'active', visibility: 'public' };
    if (params.stage) where.stage = params.stage;
    if (params.campusId) where.campusId = params.campusId;
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.startupProject.findMany({
        where, skip: (params.page - 1) * params.limit, take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
          skills: { include: { skill: true } },
          _count: { select: { applications: true } },
        },
      }),
      prisma.startupProject.count({ where }),
    ]);

    return { data, meta: PaginationHelper.buildMeta({ page: params.page, limit: params.limit }, total) };
  }

  async findById(id: number): Promise<unknown> {
    const startup = await prisma.startupProject.findFirst({
      where: { id },
      include: {
        owner: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        skills: { include: { skill: true } },
        _count: { select: { applications: true } },
      },
    });
    if (!startup) throw new NotFoundError('Startup Project');
    return startup;
  }

  async update(id: number, userId: number, input: Record<string, unknown>): Promise<unknown> {
    const startup = await prisma.startupProject.findFirst({ where: { id } });
    if (!startup) throw new NotFoundError('Startup Project');
    if (startup.ownerId !== userId) throw new ForbiddenError('Only the founder can edit');

    const { skillIds, ...data } = input as Record<string, unknown> & { skillIds?: number[] };
    if (data.positions) data.positions = JSON.stringify(data.positions);

    const updated = await prisma.startupProject.update({ where: { id }, data });

    if (skillIds) {
      await prisma.$transaction([
        prisma.startupSkill.deleteMany({ where: { projectId: id } }),
        ...skillIds.map((skillId) => prisma.startupSkill.create({ data: { projectId: id, skillId } })),
      ]);
    }

    return updated;
  }

  async archive(id: number, userId: number): Promise<void> {
    const startup = await prisma.startupProject.findFirst({ where: { id } });
    if (!startup) throw new NotFoundError('Startup Project');
    if (startup.ownerId !== userId) throw new ForbiddenError('Only the founder can archive');
    await prisma.startupProject.update({ where: { id }, data: { status: 'archived' } });
  }
}
