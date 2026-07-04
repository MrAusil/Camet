import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { ExperimentsService } from './experiments.service.js';
import type { ExperimentStatus } from '@prisma/client';

const service = new ExperimentsService();

/**
 * @swagger
 * tags:
 *   name: Experiments
 *   description: A/B testing and experimentation platform
 */

export async function listExperiments(req: Request, res: Response): Promise<void> {
  const status = req.query['status'] as string | undefined;
  const campusId = req.query['campusId'] as string | undefined;
  const data = await service.listExperiments(
    status as ExperimentStatus | undefined,
    campusId ? parseInt(campusId) : undefined,
  );
  res.json({ success: true, data });
}

export async function createExperiment(req: Request, res: Response): Promise<void> {
  const data = await service.createExperiment(req.body as Parameters<typeof service.createExperiment>[0]);
  res.status(StatusCodes.CREATED).json({ success: true, data });
}

export async function startExperiment(req: Request, res: Response): Promise<void> {
  await service.startExperiment(parseInt(req.params['id'] ?? '0'));
  res.json({ success: true, message: 'Experiment started' });
}

export async function pauseExperiment(req: Request, res: Response): Promise<void> {
  await service.pauseExperiment(parseInt(req.params['id'] ?? '0'));
  res.json({ success: true, message: 'Experiment paused' });
}

export async function concludeExperiment(req: Request, res: Response): Promise<void> {
  await service.concludeExperiment(parseInt(req.params['id'] ?? '0'));
  res.json({ success: true, message: 'Experiment concluded' });
}

export async function assignUser(req: Request, res: Response): Promise<void> {
  const data = await service.assignUser(parseInt(req.params['id'] ?? '0'), req.user!.id);
  res.json({ success: true, data });
}

export async function recordConversion(req: Request, res: Response): Promise<void> {
  const { metric, value } = req.body as { metric: string; value?: number };
  await service.recordConversion(parseInt(req.params['id'] ?? '0'), req.user!.id, metric, value);
  res.json({ success: true, message: 'Conversion recorded' });
}

export async function getResults(req: Request, res: Response): Promise<void> {
  const data = await service.getExperimentResults(parseInt(req.params['id'] ?? '0'));
  res.json({ success: true, data });
}
