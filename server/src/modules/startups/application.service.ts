import { prisma } from '../../common/database/index.js';
import { NotFoundError, ForbiddenError, ConflictError, BadRequestError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';

export class ApplicationService {
  private events = eventBus;

  async apply(userId: number, projectId: number, input: { message: string; portfolio?: unknown[]; position?: string }): Promise<unknown> {
    const project = await prisma.startupProject.findFirst({ where: { id: projectId, status: 'active' } });
    if (!project) throw new NotFoundError('Startup Project');
    if (project.ownerId === userId) throw new BadRequestError('Cannot apply to your own project');

    const existing = await prisma.startupApplication.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (existing) throw new ConflictError('You have already applied to this project');

    const app = await prisma.startupApplication.create({
      data: {
        projectId, userId, message: input.message,
        portfolio: JSON.stringify(input.portfolio ?? []),
        position: input.position,
      },
    });

    this.events.emit(EventTypes.APPLICATION_SUBMITTED, { applicationId: app.id, projectId, userId });
    return app;
  }

  async listForProject(projectId: number, ownerId: number, status?: string): Promise<unknown[]> {
    const project = await prisma.startupProject.findFirst({ where: { id: projectId } });
    if (!project) throw new NotFoundError('Startup Project');
    if (project.ownerId !== ownerId) throw new ForbiddenError('Only the founder can view applications');

    const where: Record<string, unknown> = { projectId };
    if (status) where.status = status;

    return prisma.startupApplication.findMany({
      where, orderBy: { appliedAt: 'desc' },
      include: {
        user: { select: { uuid: true, email: true, profile: { select: { displayName: true, username: true, avatar: true, skills: true } } } },
      },
    });
  }

  async listMyApplications(userId: number): Promise<unknown[]> {
    return prisma.startupApplication.findMany({
      where: { userId }, orderBy: { appliedAt: 'desc' },
      include: {
        project: { select: { title: true, stage: true, owner: { select: { profile: { select: { displayName: true, username: true } } } } } },
      },
    });
  }

  async updateStatus(applicationId: number, ownerId: number, status: string): Promise<unknown> {
    const app = await prisma.startupApplication.findFirst({
      where: { id: applicationId },
      include: { project: true },
    });
    if (!app) throw new NotFoundError('Application');
    if (app.project.ownerId !== ownerId) throw new ForbiddenError('Only the founder can update status');

    const updated = await prisma.startupApplication.update({
      where: { id: applicationId },
      data: { status: status as 'pending' | 'shortlisted' | 'accepted' | 'rejected', respondedAt: new Date() },
    });

    this.events.emit(EventTypes.APPLICATION_STATUS_CHANGED, { applicationId, status });
    return updated;
  }

  async withdraw(applicationId: number, userId: number): Promise<void> {
    const app = await prisma.startupApplication.findFirst({ where: { id: applicationId, userId } });
    if (!app) throw new NotFoundError('Application');
    await prisma.startupApplication.update({
      where: { id: applicationId },
      data: { status: 'withdrawn', respondedAt: new Date() },
    });
  }
}
