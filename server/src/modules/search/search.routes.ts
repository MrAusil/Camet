import { Router } from 'express';
import * as ctrl from './search.controller.js';

const router = Router();

router.get('/', ctrl.unifiedSearch);
router.get('/services', ctrl.searchServices);
router.get('/profiles', ctrl.searchProfiles);
router.get('/suggestions', ctrl.searchSuggestions);

export { router as searchRoutes };
