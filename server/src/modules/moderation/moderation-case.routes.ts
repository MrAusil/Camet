import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import { requireAdminRole } from '../admin/admin-rbac.middleware.js';
import {
  listCases,
  getCase,
  createCase,
  assignCase,
  escalateCase,
  resolveCase,
  dismissCase,
  addNote,
  addEvidence,
  getQueue,
  getModerationStats,
} from './moderation-case.controller.js';

const router = Router();

router.use(authenticate, requireAdminRole('moderator'));

router.get('/cases', listCases);
router.post('/cases', createCase);
router.get('/cases/:id', getCase);
router.post('/cases/:id/assign', assignCase);
router.post('/cases/:id/note', addNote);
router.post('/cases/:id/evidence', addEvidence);
router.post('/cases/:id/escalate', escalateCase);
router.post('/cases/:id/resolve', resolveCase);
router.post('/cases/:id/dismiss', dismissCase);
router.get('/queue', getQueue);
router.get('/stats', getModerationStats);

export default router;
