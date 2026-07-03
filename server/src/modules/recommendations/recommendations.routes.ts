import { Router } from 'express';
import { authMiddleware as authenticate } from '../../api/middlewares/index.js';
import {
  recommendServices,
  recommendFreelancers,
  recommendStartups,
  recommendCollaborators,
} from './recommendations.controller.js';

const router = Router();

router.use(authenticate);

router.get('/services', recommendServices);
router.get('/freelancers', recommendFreelancers);
router.get('/startups', recommendStartups);
router.get('/collaborators', recommendCollaborators);

export default router;
