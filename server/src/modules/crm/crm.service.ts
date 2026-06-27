import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError, ForbiddenError } from '../../common/errors/index.js';
import { PaginationHelper } from '../../common/utils/index.js';
import type { PaginationMeta } from '../../common/types/index.js';

const VALID_STAGE_TRANSITIONS: Record<string, string[]> = {
  lead: ['prospect', 'inactive'],
  prospect: ['client', 'inactive', 'lead'],
  client: ['inactive'],
  inactive: ['lead'],
};

export class CrmService {
  /** Create a CRM contact */
  async createContact(ownerId: number, input: {
    name: string; email?: string; contactUserId?: number;
    stage?: string; tags?: string[]; potentialRevenue?: number;
    nextFollowUpAt?: string; metadata?: Record<string, unknown>;
  }): Promise<unknown> {
    return prisma.crmContact.create({
      data: {
        ownerId,
        name: input.name,
        email: input.email,
        contactUserId: input.contactUserId,
        stage: (input.stage ?? 'lead') as 'lead' | 'prospect' | 'client' | 'inactive',
        tags: input.tags ?? [],
        potentialRevenue: input.potentialRevenue,
        nextFollowUpAt: input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : undefined,
        metadata: (input.metadata ?? {}) as Prisma.InputJsonValue,
      },
      include: {
        contactUser: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } },
      },
    });
  }

  /** Update a CRM contact */
  async updateContact(id: number, ownerId: number, input: Record<string, unknown>): Promise<unknown> {
    const contact = await prisma.crmContact.findFirst({ where: { id, ownerId } });
    if (!contact) throw new NotFoundError('CRM Contact');

    // Validate stage transition if changing stage
    if (input.stage && input.stage !== contact.stage) {
      const allowed = VALID_STAGE_TRANSITIONS[contact.stage] ?? [];
      if (!allowed.includes(input.stage as string)) {
        throw new ForbiddenError(`Cannot transition from '${contact.stage}' to '${input.stage as string}'`);
      }
    }

    const updateData: Prisma.CrmContactUpdateInput = {};
    if (input.name !== undefined) updateData.name = input.name as string;
    if (input.email !== undefined) updateData.email = input.email as string;
    if (input.stage !== undefined) updateData.stage = input.stage as 'lead' | 'prospect' | 'client' | 'inactive';
    if (input.tags !== undefined) updateData.tags = input.tags as string[];
    if (input.potentialRevenue !== undefined) updateData.potentialRevenue = input.potentialRevenue as number;
    if (input.nextFollowUpAt !== undefined) updateData.nextFollowUpAt = new Date(input.nextFollowUpAt as string);
    if (input.lastContactedAt !== undefined) updateData.lastContactedAt = new Date(input.lastContactedAt as string);

    return prisma.crmContact.update({
      where: { id }, data: updateData,
      include: { contactUser: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } } },
    });
  }

  /** List CRM contacts */
  async listContacts(ownerId: number, page: number = 1, limit: number = 20, stage?: string, tag?: string): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Prisma.CrmContactWhereInput = { ownerId };
    if (stage) where.stage = stage as 'lead' | 'prospect' | 'client' | 'inactive';
    if (tag) where.tags = { has: tag };

    const [contacts, total] = await Promise.all([
      prisma.crmContact.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          contactUser: { select: { uuid: true, profile: { select: { displayName: true, avatar: true } } } },
          _count: { select: { notes: true } },
        },
      }),
      prisma.crmContact.count({ where }),
    ]);
    return { data: contacts, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  /** Get a single contact with notes */
  async getContact(id: number, ownerId: number): Promise<unknown> {
    const contact = await prisma.crmContact.findFirst({
      where: { id, ownerId },
      include: {
        contactUser: { select: { uuid: true, profile: { select: { displayName: true, avatar: true, username: true } } } },
        notes: { orderBy: { createdAt: 'desc' }, take: 50, include: { author: { select: { profile: { select: { displayName: true } } } } } },
      },
    });
    if (!contact) throw new NotFoundError('CRM Contact');
    return contact;
  }

  /** Delete a CRM contact */
  async deleteContact(id: number, ownerId: number): Promise<void> {
    const contact = await prisma.crmContact.findFirst({ where: { id, ownerId } });
    if (!contact) throw new NotFoundError('CRM Contact');
    await prisma.crmContact.delete({ where: { id } });
  }

  /** Add a note to a contact */
  async addNote(contactId: number, ownerId: number, authorId: number, content: string, noteType?: string): Promise<unknown> {
    const contact = await prisma.crmContact.findFirst({ where: { id: contactId, ownerId } });
    if (!contact) throw new NotFoundError('CRM Contact');

    const note = await prisma.crmNote.create({
      data: { contactId, authorId, content, noteType: noteType ?? 'general' },
      include: { author: { select: { profile: { select: { displayName: true } } } } },
    });

    // Update lastContactedAt
    await prisma.crmContact.update({ where: { id: contactId }, data: { lastContactedAt: new Date() } });
    return note;
  }

  /** Get follow-up reminders */
  async getFollowUps(ownerId: number): Promise<unknown[]> {
    return prisma.crmContact.findMany({
      where: { ownerId, nextFollowUpAt: { lte: new Date() }, stage: { not: 'inactive' } },
      orderBy: { nextFollowUpAt: 'asc' },
      include: { contactUser: { select: { uuid: true, profile: { select: { displayName: true } } } } },
    });
  }

  /** Pipeline summary */
  async getPipelineSummary(ownerId: number): Promise<unknown> {
    const stages = await prisma.crmContact.groupBy({
      by: ['stage'],
      where: { ownerId },
      _count: { id: true },
      _sum: { potentialRevenue: true },
    });
    return stages.map((s) => ({
      stage: s.stage,
      count: s._count.id,
      totalRevenue: s._sum.potentialRevenue?.toNumber() ?? 0,
    }));
  }
}
