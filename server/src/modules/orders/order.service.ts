import { OrderRepository } from './order.repository.js';
import { prisma } from '../../common/database/index.js';
import type { Prisma } from '@prisma/client';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';
import type { EventType } from '../../common/events/index.js';

const STATUS_TRANSITIONS: Record<string, { allowed: string[]; actor: 'buyer' | 'seller' | 'any' }> = {
  draft: { allowed: ['pending_payment', 'cancelled'], actor: 'buyer' },
  pending_payment: { allowed: ['active', 'cancelled'], actor: 'buyer' },
  active: { allowed: ['submitted', 'cancelled'], actor: 'seller' },
  submitted: { allowed: ['completed', 'revision_requested', 'disputed'], actor: 'buyer' },
  revision_requested: { allowed: ['submitted', 'cancelled'], actor: 'seller' },
  completed: { allowed: [], actor: 'any' },
  cancelled: { allowed: [], actor: 'any' },
  disputed: { allowed: ['refunded', 'completed'], actor: 'any' },
  refunded: { allowed: [], actor: 'any' },
};

export class OrderService {
  private repo = new OrderRepository();
  private events = eventBus;

  async create(buyerId: number, input: { serviceId: number; packageId: number; requirements?: Record<string, unknown>; buyerNote?: string }): Promise<unknown> {
    const service = await prisma.service.findFirst({ where: { id: input.serviceId, status: 'published' } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId === buyerId) throw new BadRequestError('You cannot order your own service');

    const pkg = await prisma.servicePackage.findFirst({ where: { id: input.packageId, serviceId: input.serviceId } });
    if (!pkg) throw new NotFoundError('Package');

    const orderNumber = await this.repo.getNextOrderNumber();
    const serviceFee = Math.round(pkg.price * 0.1 * 100) / 100;
    const totalAmount = Math.round((pkg.price + serviceFee) * 100) / 100;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber, buyerId, sellerId: service.ownerId, serviceId: service.id,
          packageId: pkg.id, status: 'draft', price: pkg.price, serviceFee, totalAmount,
          deliveryDays: pkg.deliveryDays, requirements: (input.requirements ?? {}) as Prisma.InputJsonValue,
          buyerNote: input.buyerNote,
        },
      });

      await tx.orderTimeline.create({
        data: { orderId: created.id, event: 'order_created', actorId: buyerId, note: 'Order placed' },
      });

      return created;
    });

    this.events.emit(EventTypes.ORDER_CREATED, { orderId: order.id, buyerId, sellerId: service.ownerId });
    return order;
  }

  async findByUuid(uuid: string, userId: number): Promise<unknown> {
    const order = await this.repo.findByUuidWithDetails(uuid);
    if (!order) throw new NotFoundError('Order');
    const o = order as { buyerId: number; sellerId: number };
    if (o.buyerId !== userId && o.sellerId !== userId) throw new ForbiddenError('You are not a participant');
    return order;
  }

  async listMyOrders(userId: number, role: 'buying' | 'selling', status?: string): Promise<unknown[]> {
    return role === 'buying'
      ? this.repo.findByBuyer(userId, status)
      : this.repo.findBySeller(userId, status);
  }

  async transition(orderId: number, userId: number, targetStatus: string, note?: string): Promise<unknown> {
    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (!order) throw new NotFoundError('Order');

    const rule = STATUS_TRANSITIONS[order.status];
    if (!rule || !rule.allowed.includes(targetStatus)) {
      throw new BadRequestError(`Cannot transition from '${order.status}' to '${targetStatus}'`);
    }

    // Actor validation
    if (rule.actor === 'buyer' && order.buyerId !== userId) throw new ForbiddenError('Only the buyer can perform this action');
    if (rule.actor === 'seller' && order.sellerId !== userId) throw new ForbiddenError('Only the seller can perform this action');
    if (rule.actor === 'any' && order.buyerId !== userId && order.sellerId !== userId) throw new ForbiddenError('Not a participant');

    const data: Record<string, unknown> = { status: targetStatus };
    if (targetStatus === 'active') {
      data.dueDate = new Date(Date.now() + order.deliveryDays * 24 * 60 * 60 * 1000);
    }
    if (targetStatus === 'submitted') data.deliveredAt = new Date();
    if (targetStatus === 'completed') data.completedAt = new Date();
    if (targetStatus === 'cancelled') data.cancelledAt = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const o = await tx.order.update({ where: { id: orderId }, data });
      await tx.orderTimeline.create({
        data: { orderId, event: `status_${targetStatus}`, actorId: userId, note },
      });

      // Update service stats on completion
      if (targetStatus === 'completed') {
        await tx.service.update({
          where: { id: order.serviceId },
          data: { ordersCount: { increment: 1 } },
        });
      }

      return o;
    });

    const eventMap: Record<string, string> = {
      active: EventTypes.ORDER_PAID,
      submitted: EventTypes.ORDER_DELIVERED,
      completed: EventTypes.ORDER_COMPLETED,
      cancelled: EventTypes.ORDER_CANCELLED,
      revision_requested: EventTypes.ORDER_REVISION_REQUESTED,
      disputed: EventTypes.ORDER_DISPUTED,
    };
    if (eventMap[targetStatus]) {
      this.events.emit(eventMap[targetStatus] as EventType, { orderId, userId });
    }

    return updated;
  }

  async getTimeline(orderId: number, userId: number): Promise<unknown[]> {
    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (!order) throw new NotFoundError('Order');
    if (order.buyerId !== userId && order.sellerId !== userId) throw new ForbiddenError('Not a participant');
    return this.repo.getTimeline(orderId);
  }

  async addDeliverable(orderId: number, userId: number, data: {
    type: string; content: string; fileName?: string;
    fileUrl?: string; fileSize?: number; message?: string;
  }): Promise<unknown> {
    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (!order) throw new NotFoundError('Order');
    if (order.sellerId !== userId) throw new ForbiddenError('Only the seller can add deliverables');
    if (!['active', 'revision_requested'].includes(order.status)) {
      throw new BadRequestError('Deliverables can only be added to active orders');
    }

    const deliverable = await this.repo.addDeliverable(orderId, data);
    await this.repo.addTimelineEvent(orderId, 'deliverable_added', userId, data.message);
    return deliverable;
  }

  async getDeliverables(orderId: number, userId: number): Promise<unknown[]> {
    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (!order) throw new NotFoundError('Order');
    if (order.buyerId !== userId && order.sellerId !== userId) throw new ForbiddenError('Not a participant');
    return this.repo.getDeliverables(orderId);
  }
}
