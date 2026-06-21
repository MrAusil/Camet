import { Router } from 'express';

// Phase 1 modules
import { authRoutes } from './modules/auth/index.js';
import { userRoutes } from './modules/users/index.js';
import { profileRoutes } from './modules/profiles/index.js';
import { collegeRoutes } from './modules/colleges/index.js';
import { healthRoutes } from './modules/health/health.routes.js';

// Phase 2 modules
import { categoryRoutes } from './modules/categories/index.js';
import { skillRoutes } from './modules/skills/index.js';
import { serviceRoutes } from './modules/services/index.js';
import { orderRoutes } from './modules/orders/index.js';
import { reviewRoutes } from './modules/reviews/index.js';
import { bookmarkRoutes } from './modules/bookmarks/index.js';
import { collectionRoutes } from './modules/collections/index.js';
import { startupRoutes } from './modules/startups/index.js';
import { campusHubRoutes } from './modules/campus-hubs/index.js';
import { searchRoutes } from './modules/search/index.js';
import { discoverRoutes } from './modules/discover/index.js';
import { publicProfileRoutes } from './modules/public-profiles/index.js';
import { activityFeedRoutes } from './modules/activity-feed/index.js';
import { analyticsRoutes } from './modules/analytics/index.js';

const router = Router();

// Phase 1
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/profiles', profileRoutes);
router.use('/colleges', collegeRoutes);

// Phase 2 — Foundation
router.use('/categories', categoryRoutes);
router.use('/skills', skillRoutes);

// Phase 2 — Marketplace
router.use('/services', serviceRoutes);
router.use('/orders', orderRoutes);
router.use('/reviews', reviewRoutes);

// Phase 2 — Social
router.use('/bookmarks', bookmarkRoutes);
router.use('/collections', collectionRoutes);
router.use('/startups', startupRoutes);
router.use('/campus-hubs', campusHubRoutes);

// Phase 2 — Discovery & Intelligence
router.use('/search', searchRoutes);
router.use('/discover', discoverRoutes);
router.use('/p', publicProfileRoutes);
router.use('/feed', activityFeedRoutes);
router.use('/analytics', analyticsRoutes);

export { router as apiRoutes };
