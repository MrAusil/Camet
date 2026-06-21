import { Router } from 'express';
import * as ctrl from './discover.controller.js';
import { optionalAuthMiddleware } from '../../api/middlewares/index.js';

const router = Router();

router.get('/trending', ctrl.trending);
router.get('/featured', ctrl.featured);
router.get('/top-rated', ctrl.topRated);
router.get('/most-ordered', ctrl.mostOrdered);
router.get('/new', ctrl.newest);
router.get('/campus/:slug', ctrl.campusTrending);
router.get('/recommended', optionalAuthMiddleware, ctrl.recommended);

export { router as discoverRoutes };
