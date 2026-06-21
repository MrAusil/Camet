import { prisma } from '../../common/database/index.js';
import { NotFoundError, ForbiddenError } from '../../common/errors/index.js';

export class ServicePackageService {
  async listByService(serviceId: number): Promise<unknown[]> {
    return prisma.servicePackage.findMany({
      where: { serviceId },
      orderBy: { price: 'asc' },
    });
  }

  async create(serviceId: number, userId: number, input: {
    name: string; description: string; price: number;
    deliveryDays: number; revisions?: number; features?: unknown[];
  }): Promise<unknown> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage packages');

    return prisma.servicePackage.create({
      data: { ...input, serviceId, features: JSON.stringify(input.features ?? []) },
    });
  }

  async update(serviceId: number, packageId: number, userId: number, input: Record<string, unknown>): Promise<unknown> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage packages');

    const pkg = await prisma.servicePackage.findFirst({ where: { id: packageId, serviceId } });
    if (!pkg) throw new NotFoundError('Package');

    if (input.features) {
      input.features = JSON.stringify(input.features);
    }

    return prisma.servicePackage.update({ where: { id: packageId }, data: input });
  }

  async remove(serviceId: number, packageId: number, userId: number): Promise<void> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage packages');

    await prisma.servicePackage.delete({ where: { id: packageId } });
  }
}

export class ServiceFaqService {
  async listByService(serviceId: number): Promise<unknown[]> {
    return prisma.serviceFaq.findMany({ where: { serviceId }, orderBy: { sortOrder: 'asc' } });
  }

  async create(serviceId: number, userId: number, input: { question: string; answer: string; sortOrder?: number }): Promise<unknown> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage FAQs');

    return prisma.serviceFaq.create({ data: { ...input, serviceId } });
  }

  async update(serviceId: number, faqId: number, userId: number, input: Record<string, unknown>): Promise<unknown> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage FAQs');

    return prisma.serviceFaq.update({ where: { id: faqId }, data: input });
  }

  async remove(serviceId: number, faqId: number, userId: number): Promise<void> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage FAQs');

    await prisma.serviceFaq.delete({ where: { id: faqId } });
  }
}

export class ServiceRequirementService {
  async listByService(serviceId: number): Promise<unknown[]> {
    return prisma.serviceRequirement.findMany({ where: { serviceId }, orderBy: { sortOrder: 'asc' } });
  }

  async create(serviceId: number, userId: number, input: {
    question: string; type?: string; required?: boolean; options?: unknown[]; placeholder?: string; sortOrder?: number;
  }): Promise<unknown> {
    const service = await prisma.service.findFirst({ where: { id: serviceId } });
    if (!service) throw new NotFoundError('Service');
    if (service.ownerId !== userId) throw new ForbiddenError('Only the owner can manage requirements');

    return prisma.serviceRequirement.create({
      data: { ...input, serviceId, options: JSON.stringify(input.options ?? []) },
    });
  }
}
