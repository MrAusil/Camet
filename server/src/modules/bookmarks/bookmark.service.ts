import { prisma } from '../../common/database/index.js';
import type { PaginationMeta } from '../../common/types/index.js';
import { PaginationHelper } from '../../common/utils/index.js';

export class BookmarkService {
  async toggle(userId: number, targetType: string, targetId: number): Promise<{ bookmarked: boolean }> {
    const existing = await prisma.bookmark.findUnique({
      where: { userId_targetType_targetId: { userId, targetType: targetType as 'service' | 'profile' | 'project' | 'startup', targetId } },
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      return { bookmarked: false };
    }

    await prisma.bookmark.create({
      data: { userId, targetType: targetType as 'service' | 'profile' | 'project' | 'startup', targetId },
    });
    return { bookmarked: true };
  }

  async list(userId: number, targetType: string | undefined, page: number, limit: number): Promise<{ data: unknown[]; meta: PaginationMeta }> {
    const where: Record<string, unknown> = { userId };
    if (targetType) where.targetType = targetType;

    const [data, total] = await Promise.all([
      prisma.bookmark.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.bookmark.count({ where }),
    ]);

    return { data, meta: PaginationHelper.buildMeta({ page, limit }, total) };
  }

  async check(userId: number, targetType: string, targetId: number): Promise<boolean> {
    const count = await prisma.bookmark.count({
      where: { userId, targetType: targetType as 'service' | 'profile' | 'project' | 'startup', targetId },
    });
    return count > 0;
  }

  async remove(id: number, userId: number): Promise<void> {
    const bookmark = await prisma.bookmark.findFirst({ where: { id, userId } });
    if (!bookmark) return;
    await prisma.bookmark.delete({ where: { id } });
  }
}
