import { Router } from 'express';
import * as ctrl from './startup.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(3).max(200).trim(),
  description: z.string().min(20).max(10000),
  vision: z.string().max(5000).optional(),
  stage: z.enum(['idea', 'mvp', 'beta', 'launched', 'scaling']).default('idea'),
  visibility: z.enum(['public', 'campus_only', 'private']).default('public'),
  teamSize: z.number().int().min(1).default(1),
  positions: z.array(z.object({ title: z.string(), description: z.string().optional() })).optional(),
  campusId: z.number().int().positive().optional(),
  skillIds: z.array(z.number().int().positive()).max(20).optional(),
});
const applySchema = z.object({
  message: z.string().min(10).max(5000),
  portfolio: z.array(z.object({ title: z.string(), url: z.string().url() })).optional(),
  position: z.string().max(100).optional(),
});
const statusSchema = z.object({
  status: z.enum(['pending', 'shortlisted', 'accepted', 'rejected']),
});

const router = Router();

router.get('/', ctrl.browseStartups);
router.get('/applications/mine', authMiddleware, ctrl.myApplications);
router.get('/:id', ctrl.getStartup);
router.post('/', authMiddleware, validateBody(createSchema), ctrl.createStartup);
router.patch('/:id', authMiddleware, ctrl.updateStartup);
router.delete('/:id', authMiddleware, ctrl.archiveStartup);

// Applications
router.post('/:id/applications', authMiddleware, validateBody(applySchema), ctrl.applyToStartup);
router.get('/:id/applications', authMiddleware, ctrl.listApplications);
router.patch('/applications/:appId/status', authMiddleware, validateBody(statusSchema), ctrl.updateApplicationStatus);
router.post('/applications/:appId/withdraw', authMiddleware, ctrl.withdrawApplication);

export { router as startupRoutes };
