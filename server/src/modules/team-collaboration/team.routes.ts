import { Router } from 'express';
import * as ctrl from './team.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const channelSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  channelType: z.enum(['general', 'announcements', 'tasks', 'recruitment', 'internal']).optional(),
  description: z.string().max(2000).optional(),
});

const messageSchema = z.object({
  content: z.string().min(1).max(10000),
});

const router = Router();
router.use(authMiddleware);

// Channels
router.get('/projects/:projectId/channels', ctrl.listChannels);
router.post('/projects/:projectId/channels', validateBody(channelSchema), ctrl.createChannel);
router.get('/channels/:channelId', ctrl.getChannel);
router.post('/channels/:channelId/archive', ctrl.archiveChannel);

// Messages
router.get('/channels/:channelId/messages', ctrl.listMessages);
router.post('/channels/:channelId/messages', validateBody(messageSchema), ctrl.sendMessage);
router.delete('/messages/:messageId', ctrl.deleteMessage);
router.post('/messages/:messageId/pin', ctrl.togglePin);

export { router as teamRoutes };
