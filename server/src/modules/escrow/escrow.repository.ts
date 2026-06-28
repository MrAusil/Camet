import { prisma } from '../../common/database/index.js';
import type { Prisma, Escrow, EscrowEvent } from '@prisma/client';

export class EscrowRepository {
  async findByOrderId(orderId: number): Promise<Escrow | null> {
    return prisma.escrow.findUnique({ where: { orderId } });
  }

  async findByUuid(uuid: string): Promise<Escrow | null> {
    return prisma.escrow.findUnique({ where: { uuid } });
  }

  async findById(id: number): Promise<Escrow | null> {
    return prisma.escrow.findFirst({ where: { id } });
  }

  async findByBuyer(buyerId: number, status?: string): Promise<Escrow[]> {
    const where: Prisma.EscrowWhereInput = { buyerId };
    if (status) where.status = status as Prisma.EnumEscrowStatusFilter;
    return prisma.escrow.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async findBySeller(sellerId: number, status?: string): Promise<Escrow[]> {
    const where: Prisma.EscrowWhereInput = { sellerId };
    if (status) where.status = status as Prisma.EnumEscrowStatusFilter;
    return prisma.escrow.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async getEvents(escrowId: number): Promise<EscrowEvent[]> {
    return prisma.escrowEvent.findMany({
      where: { escrowId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
