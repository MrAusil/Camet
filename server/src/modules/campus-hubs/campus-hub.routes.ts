import { Router } from 'express';
import * as ctrl from './campus-hub.controller.js';

const router = Router();

router.get('/', ctrl.listHubs);
router.get('/:slug', ctrl.getHub);
router.get('/:slug/leaderboard', ctrl.getLeaderboard);
router.get('/:slug/services', ctrl.getHubServices);
router.get('/:slug/startups', ctrl.getHubStartups);

export { router as campusHubRoutes };
