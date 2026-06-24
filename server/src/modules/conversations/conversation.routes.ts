import { Router } from 'express';
import * as ctrl from './conversation.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const directSchema = z.object({ userId: z.number().int().positive() });
const groupSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  description: z.string().max(2000).optional(),
  participantIds: z.array(z.number().int().positive()).min(1).max(100),
});
const contextSchema = z.object({
  type: z.enum(['order', 'project', 'startup']),
  contextId: z.number().int().positive(),
  title: z.string().max(200).optional(),
  participantIds: z.array(z.number().int().positive()).min(1).max(50),
});
const participantSchema = z.object({ userId: z.number().int().positive() });
const roleSchema = z.object({ role: z.enum(['admin', 'member', 'viewer']) });

const router = Router();
router.use(authMiddleware);

router.post('/direct', validateBody(directSchema), ctrl.createDirect);
router.post('/group', validateBody(groupSchema), ctrl.createGroup);
router.post('/context', validateBody(contextSchema), ctrl.createContext);
router.get('/', ctrl.listConversations);
router.get('/:id', ctrl.getConversation);
router.post('/:id/archive', ctrl.toggleArchive);
router.post('/:id/mute', ctrl.toggleMute);
router.post('/:id/pin', ctrl.togglePin);
router.post('/:id/participants', validateBody(participantSchema), ctrl.addParticipant);
router.delete('/:id/participants/:userId', ctrl.removeParticipant);
router.patch('/:id/participants/:userId/role', validateBody(roleSchema), ctrl.updateRole);

export { router as conversationRoutes };
