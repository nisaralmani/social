import { Router } from 'express';
import { shopifyController } from '../controllers/shopifyController';
import { aiController } from '../controllers/aiController';
import { brandController } from '../controllers/brandController';
import { trendController } from '../controllers/trendController';
import { socialController } from '../controllers/socialController';
import videoRouter from './videoRoutes';

const router = Router();

// =========================================================================
// Shopify Integrations & Product Sync
// =========================================================================
router.get('/shopify/auth', shopifyController.authInitiate);
router.get('/shopify/callback', shopifyController.authCallback);
router.post('/shopify/mock-connect', shopifyController.connectMockStore);
router.post('/shopify/sync', shopifyController.syncProducts);
router.get('/shopify/sync/status/:jobId', shopifyController.getSyncStatus);
router.get('/shopify/products', shopifyController.getProducts);
router.post('/shopify/products/manual', shopifyController.createManualProduct);
router.post('/shopify/products/import-csv', shopifyController.importCSVProducts);
router.post('/shopify/webhooks/product-update', shopifyController.handleShopifyWebhook);

import { billingService } from '../services/billingService';

// =========================================================================
// Shopify App Billing Architecture
// =========================================================================
router.post('/shopify/billing/subscribe', billingService.createSubscription);

import { aiRateLimiter } from '../middleware/rateLimiter';

// =========================================================================
// AI Social Engine Generations
// =========================================================================
router.post('/ai/generate-text', aiRateLimiter, aiController.generateText);
router.post('/ai/generate-text-stream', aiRateLimiter, aiController.generateTextStream);
router.post('/ai/generate-image', aiRateLimiter, aiController.generateImage);
router.post('/ai/generate-video', aiRateLimiter, aiController.generateVideo);
router.post('/ai/history/save', aiController.saveManualHistory);
router.get('/ai/history/content', aiController.getContentHistory);
router.get('/ai/history/images', aiController.getImageHistory);
router.delete('/ai/history/content/:id', aiController.deleteHistoryItem);
router.get('/ai/history/media', aiController.getMediaHistory);

// =========================================================================
// AI Video Generation Studio
// =========================================================================
router.use('/video', videoRouter);

// =========================================================================
// Brand Settings & Reusable Prompts Engine
// =========================================================================
router.get('/brand/settings', brandController.getBrandSettings);
router.post('/brand/settings', brandController.updateBrandSettings);
router.get('/brand/prompts', brandController.getPromptTemplates);
router.post('/brand/prompts', brandController.createPromptTemplate);
router.delete('/brand/prompts/:id', brandController.deletePromptTemplate);

// =========================================================================
// Version 2: Social Trends & AI Analytics
// =========================================================================
router.get('/trends', trendController.getTrends);
router.post('/trends/match', trendController.matchProductToTrends);
router.post('/trends/score', trendController.scoreContent);
router.post('/trends/ab-variants', trendController.generateABVariants);
router.post('/trends/telemetry', trendController.logTelemetry);
router.get('/trends/telemetry', trendController.getTelemetryStats);

// =========================================================================
// Version 3: Social Media Auto Posting & Scheduling
// =========================================================================
router.get('/social/accounts', socialController.getAccounts);
router.post('/social/connect-mock', socialController.connectMockAccount);
router.get('/social/queue', socialController.getQueue);
router.post('/social/schedule', socialController.schedulePost);
router.post('/social/approve/:id', socialController.approvePost);
router.post('/social/adapt-caption', socialController.adaptCaption);
router.delete('/social/posts/:id', socialController.cancelPost);
router.post('/social/generate-weekly', socialController.generateWeeklyPlan);

export default router;
