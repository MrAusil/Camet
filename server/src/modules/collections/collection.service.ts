import { prisma } from '../../common/database/index.js';
import { NotFoundError, ForbiddenError } from '../../common/errors/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import { PaginationHelper } from '../../common/utils/index.js';

export class CollectionService {
  async create(userId: number, input: { title: string; description?: string; visibility?: string }): Promise<unknown> {
    return prisma.collection.create({
      data: { ...input, userId, visibility: (input.visibility ?? 'public') as 'public' | 'private' | 'campus_only' },
    });
  }

  async list(userId: number | undefined, page: number, limit: number): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Record<string, unknown> = userId ? { userId } : { visibility: 'public' };
    const [data, total] = await Promise.all([
      prisma.collection.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { items: true } }, user: { select: { profile: { select: { displayName: true, username: true, avatar: true } } } } },
      }),
      prisma.collection.count({ where }),
    ]);
    return { data, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  async findById(id: number): Promise<unknown> {
    const col = await prisma.collection.findFirst({
      where: { id },
      include: {
        items: { orderBy: { sortOrder: 'asc' } },
        user: { select: { profile: { select: { displayName: true, username: true, avatar: true } } } },
      },
    });
    if (!col) throw new NotFoundError('Collection');
    return col;
  }

  async update(id: number, userId: number, input: Record<string, unknown>): Promise<unknown> {
    const col = await prisma.collection.findFirst({ where: { id } });
    if (!col) throw new NotFoundError('Collection');
    if (col.userId !== userId) throw new ForbiddenError('Only the owner can update');
    return prisma.collection.update({ where: { id }, data: input });
  }

  async remove(id: number, userId: number): Promise<void> {
    const col = await prisma.collection.findFirst({ where: { id } });
    if (!col) throw new NotFoundError('Collection');
    if (col.userId !== userId) throw new ForbiddenError('Only the owner can delete');
    await prisma.collection.delete({ where: { id } });
  }

  async addItem(collectionId: number, userId: number, input: { targetType: string; targetId: number; note?: string; sortOrder?: number }): Promise<unknown> {
    const col = await prisma.collection.findFirst({ where: { id: collectionId } });
    if (!col) throw new NotFoundError('Collection');
    if (col.userId !== userId) throw new ForbiddenError('Only the owner can add items');
    return prisma.collectionItem.create({
      data: { collectionId, targetType: input.targetType as 'service' | 'profile' | 'project' | 'startup', targetId: input.targetId, note: input.note, sortOrder: input.sortOrder ?? 0 },
    });
  }

  async removeItem(collectionId: number, itemId: number, userId: number): Promise<void> {
    const col = await prisma.collection.findFirst({ where: { id: collectionId } });
    if (!col) throw new NotFoundError('Collection');
    if (col.userId !== userId) throw new ForbiddenError('Only the owner can remove items');
    await prisma.collectionItem.delete({ where: { id: itemId } });
  }
}
