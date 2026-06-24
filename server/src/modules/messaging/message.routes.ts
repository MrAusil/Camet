import { Router } from 'express';
import * as ctrl from './message.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const sendSchema = z.object({
  content: z.string().min(1).max(10000),
  messageType: z.enum(['text', 'image', 'file', 'link', 'system', 'announcement', 'milestone', 'application_update', 'order_update']).optional(),
  replyToId: z.number().int().positive().optional(),
  threadId: z.number().int().positive().optional(),
  attachmentIds: z.array(z.number().int().positive()).max(20).optional(),
});
const editSchema = z.object({ content: z.string().min(1).max(10000) });
const reactSchema = z.object({ emoji: z.string().min(1).max(20) });
const forwardSchema = z.object({ conversationId: z.number().int().positive() });

const router = Router();
router.use(authMiddleware);

// Unread counts
router.get('/unread', ctrl.getUnreadCounts);

// Conversation messages
router.get('/conversations/:conversationId', ctrl.listMessages);
router.post('/conversations/:conversationId', validateBody(sendSchema), ctrl.sendMessage);
router.post('/conversations/:conversationId/read', ctrl.markRead);
router.get('/conversations/:conversationId/pins', ctrl.getPins);
router.post('/conversations/:conversationId/:id/pin', ctrl.pinMessage);

// Message actions
router.patch('/:id', validateBody(editSchema), ctrl.editMessage);
router.delete('/:id', ctrl.deleteMessage);
router.post('/:id/react', validateBody(reactSchema), ctrl.reactToMessage);
router.post('/:id/forward', validateBody(forwardSchema), ctrl.forwardMessage);

export { router as messageRoutes };
