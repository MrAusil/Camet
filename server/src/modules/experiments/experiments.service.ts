import { PrismaService } from '../../common/database/index.js';
import { logger } from '../../common/logging/index.js';
import type { ExperimentStatus } from '@prisma/client';

export interface CreateExperimentInput {
  name: string;
  description?: string;
  hypothesis?: string;
  targetMetric: string;
  trafficPercent?: number;
  campusId?: number;
  variants: Array<{
    name: string;
    description?: string;
    trafficSplit: number;
    isControl?: boolean;
    config?: Record<string, unknown>;
  }>;
}

export class ExperimentsService {
  private db = PrismaService.getInstance().client;

  async createExperiment(input: CreateExperimentInput): Promise<{ id: number; uuid: string }> {
    const totalSplit = input.variants.reduce((sum, v) => sum + v.trafficSplit, 0);
    if (Math.abs(totalSplit - 1.0) > 0.01) {
      throw new Error(`Variant traffic splits must sum to 1.0 (got ${totalSplit})`);
    }

    const controlVariants = input.variants.filter((v) => v.isControl);
    if (controlVariants.length !== 1) {
      throw new Error('Exactly one control variant is required');
    }

    const experiment = await this.db.experiment.create({
      data: {
        name: input.name,
        description: input.description,
        hypothesis: input.hypothesis,
        targetMetric: input.targetMetric,
        trafficPercent: input.trafficPercent ?? 100,
        campusId: input.campusId,
        variants: {
          create: input.variants.map((v) => ({
            name: v.name,
            description: v.description,
            trafficSplit: v.trafficSplit,
            isControl: v.isControl ?? false,
            config: (v.config ?? {}) as never,
          })),
        },
      },
      select: { id: true, uuid: true },
    });

    logger.info(`Experiment created: ${input.name} (id=${experiment.id})`);
    return experiment;
  }

  async startExperiment(experimentId: number): Promise<void> {
    await this.db.experiment.update({
      where: { id: experimentId },
      data: { status: 'running', startedAt: new Date() },
    });
    logger.info(`Experiment started: id=${experimentId}`);
  }

  async pauseExperiment(experimentId: number): Promise<void> {
    await this.db.experiment.update({
      where: { id: experimentId },
      data: { status: 'paused' },
    });
  }

  async concludeExperiment(experimentId: number): Promise<void> {
    await this.db.experiment.update({
      where: { id: experimentId },
      data: { status: 'concluded', concludedAt: new Date() },
    });
    logger.info(`Experiment concluded: id=${experimentId}`);
  }

  async assignUser(
    experimentId: number,
    userId: number,
  ): Promise<{ variantId: number; variantName: string; isControl: boolean } | null> {
    // Check existing assignment
    const existing = await this.db.experimentAssignment.findUnique({
      where: { experimentId_userId: { experimentId, userId } },
      include: { variant: true },
    });

    if (existing) {
      return {
        variantId: existing.variantId,
        variantName: existing.variant.name,
        isControl: existing.variant.isControl,
      };
    }

    const experiment = await this.db.experiment.findUnique({
      where: { id: experimentId, status: 'running' },
      include: { variants: true },
    });

    if (!experiment) return null;

    // Traffic percentage check
    const userHash = userId % 100;
    if (userHash >= experiment.trafficPercent) return null;

    // Assign variant by traffic split
    const rand = (userId * 31 + experimentId * 17) % 1000 / 1000;
    let cumulative = 0;
    let selectedVariant: typeof experiment.variants[0] | undefined = experiment.variants[0];

    for (const variant of experiment.variants) {
      cumulative += variant.trafficSplit;
      if (rand < cumulative) {
        selectedVariant = variant;
        break;
      }
    }

    if (!selectedVariant) return null;

    await this.db.experimentAssignment.create({
      data: { experimentId, variantId: selectedVariant.id, userId },
    });

    return {
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      isControl: selectedVariant.isControl,
    };
  }

  async recordConversion(
    experimentId: number,
    userId: number,
    metric: string,
    value: number = 1,
  ): Promise<void> {
    const assignment = await this.db.experimentAssignment.findUnique({
      where: { experimentId_userId: { experimentId, userId } },
    });

    if (!assignment) return;

    await this.db.experimentConversion.create({
      data: { experimentId, userId, variantId: assignment.variantId, metric, value },
    });
  }

  async getExperimentResults(experimentId: number): Promise<{
    experiment: unknown;
    variants: Array<{
      id: number;
      name: string;
      isControl: boolean;
      assignments: number;
      conversions: number;
      conversionRate: number;
      avgValue: number;
    }>;
  }> {
    const experiment = await this.db.experiment.findUniqueOrThrow({
      where: { id: experimentId },
      include: { variants: true },
    });

    const results = await Promise.all(
      experiment.variants.map(async (variant) => {
        const [assignments, conversions, conversionAgg] = await Promise.all([
          this.db.experimentAssignment.count({
            where: { experimentId, variantId: variant.id },
          }),
          this.db.experimentConversion.count({
            where: { experimentId, variantId: variant.id },
          }),
          this.db.experimentConversion.aggregate({
            where: { experimentId, variantId: variant.id },
            _avg: { value: true },
          }),
        ]);

        return {
          id: variant.id,
          name: variant.name,
          isControl: variant.isControl,
          assignments,
          conversions,
          conversionRate: assignments > 0 ? conversions / assignments : 0,
          avgValue: Number(conversionAgg._avg.value ?? 0),
        };
      }),
    );

    return { experiment, variants: results };
  }

  async listExperiments(status?: ExperimentStatus, campusId?: number): Promise<unknown[]> {
    return this.db.experiment.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(campusId ? { campusId } : {}),
      },
      include: {
        _count: { select: { variants: true, assignments: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
