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

// Phase 3 modules
import { conversationRoutes } from './modules/conversations/index.js';
import { messageRoutes } from './modules/messaging/index.js';
import { notificationRoutes } from './modules/notifications/index.js';
import { presenceRoutes } from './modules/presence/index.js';
import { attachmentRoutes } from './modules/attachments/index.js';
import { mentionRoutes } from './modules/mentions/index.js';
import { crmRoutes } from './modules/crm/index.js';
import { teamRoutes } from './modules/team-collaboration/index.js';
import { activityStreamRoutes } from './modules/activity-streaming/index.js';
import { moderationRoutes } from './modules/moderation/index.js';
import { messageSearchRoutes } from './modules/message-search/index.js';

// Phase 4 modules
import { walletRoutes } from './modules/wallets/index.js';
import { escrowRoutes } from './modules/escrow/index.js';
import { paymentRoutes } from './modules/payments/index.js';
import { disputeRoutes } from './modules/disputes/index.js';
import { payoutRoutes } from './modules/payouts/index.js';
import { commissionRoutes } from './modules/commissions/index.js';
import { subscriptionRoutes } from './modules/subscriptions/index.js';
import { boostRoutes } from './modules/boosts/index.js';
import { referralRoutes } from './modules/referrals/index.js';
import { rewardRoutes } from './modules/rewards/index.js';
import { invoiceRoutes } from './modules/invoices/index.js';
import { webhookRoutes } from './modules/webhooks/index.js';
import { fraudRoutes } from './modules/fraud/index.js';
import { financialReportRoutes } from './modules/financial-reports/index.js';
import { adminFinanceRoutes } from './modules/admin-finance/index.js';

// Phase 5 modules
import { adminRouter } from './modules/admin/index.js';
import { moderationCaseRouter } from './modules/moderation/index.js';
import { auditRouter } from './modules/audit/index.js';
import { featureFlagsRouter } from './modules/feature-flags/index.js';
import { platformSettingsRouter } from './modules/platform-settings/index.js';
import { recommendationsRouter } from './modules/recommendations/index.js';
import { rankingRouter } from './modules/ranking/index.js';
import { experimentsRouter } from './modules/experiments/index.js';
import { warehouseRouter } from './modules/analytics-warehouse/index.js';
import { campusNetworkRouter } from './modules/campus-network/index.js';
import { complianceRouter } from './modules/compliance/index.js';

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

// Phase 3 — Communication & Collaboration
router.use('/conversations', conversationRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/presence', presenceRoutes);
router.use('/attachments', attachmentRoutes);
router.use('/mentions', mentionRoutes);
router.use('/crm', crmRoutes);
router.use('/teams', teamRoutes);
router.use('/activity-stream', activityStreamRoutes);
router.use('/moderation', moderationRoutes);
router.use('/message-search', messageSearchRoutes);

// Phase 4 — Financial & Monetization
router.use('/wallets', walletRoutes);
router.use('/escrow', escrowRoutes);
router.use('/payments', paymentRoutes);
router.use('/disputes', disputeRoutes);
router.use('/payouts', payoutRoutes);
router.use('/commissions', commissionRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/boosts', boostRoutes);
router.use('/referrals', referralRoutes);
router.use('/rewards', rewardRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/fraud', fraudRoutes);
router.use('/financial-reports', financialReportRoutes);
router.use('/admin/finance', adminFinanceRoutes);

// Phase 5 — Platform Operations
router.use('/admin', adminRouter);
router.use('/moderation/cases', moderationCaseRouter);
router.use('/audit', auditRouter);
router.use('/feature-flags', featureFlagsRouter);
router.use('/platform-settings', platformSettingsRouter);
router.use('/recommendations', recommendationsRouter);
router.use('/ranking', rankingRouter);
router.use('/experiments', experimentsRouter);
router.use('/analytics/warehouse', warehouseRouter);
router.use('/campus-network', campusNetworkRouter);
router.use('/compliance', complianceRouter);

export { router as apiRoutes };
