import { prisma } from '../../common/database/index.js';
import { NotFoundError, BadRequestError, ConflictError, ForbiddenError } from '../../common/errors/index.js';
import { eventBus, EventTypes } from '../../common/events/index.js';

export class ReviewService {
  private events = eventBus;

  async create(reviewerId: number, input: {
    orderId: number; rating: number; communication?: number; quality?: number;
    delivery?: number; professionalism?: number; value?: number; comment?: string;
  }): Promise<unknown> {
    const order = await prisma.order.findFirst({ where: { id: input.orderId }, include: { review: true } });
    if (!order) throw new NotFoundError('Order');
    if (order.status !== 'completed') throw new BadRequestError('Can only review completed orders');
    if (order.review) throw new ConflictError('This order has already been reviewed');
    if (order.buyerId !== reviewerId && order.sellerId !== reviewerId) throw new ForbiddenError('Not a participant');

    const revieweeId = order.buyerId === reviewerId ? order.sellerId : order.buyerId;

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          orderId: input.orderId, reviewerId, revieweeId,
          rating: input.rating,
          communication: input.communication ?? 0,
          quality: input.quality ?? 0,
          delivery: input.delivery ?? 0,
          professionalism: input.professionalism ?? 0,
          value: input.value ?? 0,
          comment: input.comment,
        },
      });

      // Update service rating aggregates
      const serviceReviews = await tx.review.findMany({
        where: { order: { serviceId: order.serviceId } },
        select: { rating: true },
      });
      const avgRating = serviceReviews.reduce((sum, r) => sum + r.rating, 0) / serviceReviews.length;
      await tx.service.update({
        where: { id: order.serviceId },
        data: { ratingAvg: Math.round(avgRating * 100) / 100, ratingCount: serviceReviews.length },
      });

      return created;
    });

    this.events.emit(EventTypes.REVIEW_CREATED, { reviewId: review.id, reviewerId, revieweeId, orderId: input.orderId });
    return review;
  }

  async findByUser(userId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; total: number }> {
    const where = { revieweeId: userId };
    const [data, total] = await Promise.all([
      prisma.review.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reviewer: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
          order: { select: { service: { select: { title: true, slug: true } } } },
        },
      }),
      prisma.review.count({ where }),
    ]);
    return { data, total };
  }

  async findByService(serviceId: number, page: number = 1, limit: number = 20): Promise<{ data: unknown[]; total: number }> {
    const where = { order: { serviceId } };
    const [data, total] = await Promise.all([
      prisma.review.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reviewer: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        },
      }),
      prisma.review.count({ where }),
    ]);
    return { data, total };
  }

  async findById(id: number): Promise<unknown> {
    const review = await prisma.review.findFirst({
      where: { id },
      include: {
        reviewer: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        reviewee: { select: { uuid: true, profile: { select: { displayName: true, username: true, avatar: true } } } },
        order: { select: { service: { select: { title: true, slug: true } } } },
      },
    });
    if (!review) throw new NotFoundError('Review');
    return review;
  }
}
