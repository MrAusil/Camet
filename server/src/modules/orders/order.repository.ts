import type { Order, Prisma } from '@prisma/client';
import { BaseRepository } from '../../common/database/index.js';

export class OrderRepository extends BaseRepository<Order> {
  protected readonly modelName = 'order';
  protected readonly allowedSortFields = ['createdAt', 'totalAmount', 'dueDate'];

  // Override base to include relations
  async findByUuidWithDetails(uuid: string): Promise<unknown> {
    return this.prisma.order.findUnique({
      where: { uuid },
      include: {
        buyer: { select: { uuid: true, email: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        seller: { select: { uuid: true, email: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        service: { select: { id: true, title: true, slug: true, thumbnail: true } },
        package: true,
        timeline: { orderBy: { createdAt: 'desc' } },
        deliverables: { orderBy: { createdAt: 'desc' } },
        review: true,
      },
    });
  }

  async findByBuyer(buyerId: number, status?: string): Promise<Order[]> {
    const where: Record<string, unknown> = { buyerId };
    if (status) where.status = status;
    return this.prisma.order.findMany({
      where, orderBy: { createdAt: 'desc' },
      include: {
        service: { select: { title: true, slug: true, thumbnail: true } },
        seller: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        package: { select: { name: true } },
      },
    });
  }

  async findBySeller(sellerId: number, status?: string): Promise<Order[]> {
    const where: Record<string, unknown> = { sellerId };
    if (status) where.status = status;
    return this.prisma.order.findMany({
      where, orderBy: { createdAt: 'desc' },
      include: {
        service: { select: { title: true, slug: true, thumbnail: true } },
        buyer: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        package: { select: { name: true } },
      },
    });
  }

  async getNextOrderNumber(): Promise<string> {
    const count = await this.prisma.order.count();
    return `CMT-${String(count + 1).padStart(7, '0')}`;
  }

  async countByServiceId(serviceId: number): Promise<number> {
    return this.prisma.order.count({ where: { serviceId, status: 'completed' } });
  }

  async addTimelineEvent(orderId: number, event: string, actorId?: number, note?: string, metadata?: Record<string, unknown>): Promise<void> {
    await this.prisma.orderTimeline.create({
      data: { orderId, event, actorId, note, metadata: (metadata ?? {}) as Prisma.InputJsonValue },
    });
  }

  async getTimeline(orderId: number): Promise<unknown[]> {
    return this.prisma.orderTimeline.findMany({
      where: { orderId }, orderBy: { createdAt: 'desc' },
    });
  }

  async addDeliverable(orderId: number, data: {
    type: string; content: string; fileName?: string;
    fileUrl?: string; fileSize?: number; version?: number; message?: string;
  }): Promise<unknown> {
    const latestVersion = await this.prisma.orderDeliverable.findFirst({
      where: { orderId }, orderBy: { version: 'desc' },
    });
    const version = (latestVersion?.version ?? 0) + 1;

    return this.prisma.orderDeliverable.create({
      data: { ...data, orderId, version, type: data.type as 'text' | 'file' | 'link' },
    });
  }

  async getDeliverables(orderId: number): Promise<unknown[]> {
    return this.prisma.orderDeliverable.findMany({
      where: { orderId }, orderBy: { createdAt: 'desc' },
    });
  }
}
