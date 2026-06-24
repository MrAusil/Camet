import { Router } from 'express';
import * as ctrl from './notification.controller.js';
import { authMiddleware, validateBody } from '../../api/middlewares/index.js';
import { z } from 'zod';

const settingsSchema = z.object({
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  messageNotifications: z.boolean().optional(),
  orderNotifications: z.boolean().optional(),
  projectNotifications: z.boolean().optional(),
  startupNotifications: z.boolean().optional(),
  marketingEmails: z.boolean().optional(),
  quietHoursEnabled: z.boolean().optional(),
  quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  quietHoursTimezone: z.string().max(50).optional(),
});

const router = Router();
router.use(authMiddleware);

router.get('/', ctrl.listNotifications);
router.get('/unread-count', ctrl.getUnreadCount);
router.post('/read-all', ctrl.markAllRead);
router.post('/:id/read', ctrl.markRead);
router.delete('/:id', ctrl.deleteNotification);

// Settings
router.get('/settings', ctrl.getSettings);
router.patch('/settings', validateBody(settingsSchema), ctrl.updateSettings);

export { router as notificationRoutes };
