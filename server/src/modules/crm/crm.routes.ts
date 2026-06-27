import { Router } from 'express';
import * as ctrl from './crm.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  name: z.string().min(1).max(200).trim(),
  email: z.string().email().max(300).optional(),
  contactUserId: z.number().int().positive().optional(),
  stage: z.enum(['lead', 'prospect', 'client', 'inactive']).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  potentialRevenue: z.number().min(0).optional(),
  nextFollowUpAt: z.string().datetime().optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  email: z.string().email().max(300).optional(),
  stage: z.enum(['lead', 'prospect', 'client', 'inactive']).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  potentialRevenue: z.number().min(0).optional(),
  nextFollowUpAt: z.string().datetime().optional(),
  lastContactedAt: z.string().datetime().optional(),
});

const noteSchema = z.object({
  content: z.string().min(1).max(5000),
  noteType: z.enum(['general', 'follow_up', 'meeting', 'call', 'email']).optional(),
});

const router = Router();
router.use(authMiddleware);

router.get('/pipeline', ctrl.getPipeline);
router.get('/follow-ups', ctrl.getFollowUps);
router.get('/', ctrl.listContacts);
router.post('/', validateBody(createSchema), ctrl.createContact);
router.get('/:id', ctrl.getContact);
router.patch('/:id', validateBody(updateSchema), ctrl.updateContact);
router.delete('/:id', ctrl.deleteContact);
router.post('/:id/notes', validateBody(noteSchema), ctrl.addNote);

export { router as crmRoutes };
