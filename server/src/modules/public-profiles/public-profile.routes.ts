import { Router } from 'express';
import * as ctrl from './public-profile.controller.js';

const router = Router();

router.get('/:username', ctrl.getPublicProfile);
router.get('/:username/services', ctrl.getPublicServices);
router.get('/:username/reviews', ctrl.getPublicReviews);
router.get('/:username/startups', ctrl.getPublicStartups);

export { router as publicProfileRoutes };
