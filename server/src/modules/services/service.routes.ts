import { Router } from 'express';
import * as ctrl from './service.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(5).max(200).trim(),
  description: z.string().min(20).max(10000),
  shortDescription: z.string().max(500).optional(),
  categoryId: z.number().int().positive().optional(),
  pricingType: z.enum(['fixed', 'hourly', 'custom']).default('fixed'),
  visibility: z.enum(['public', 'campus_only', 'private']).default('public'),
  tags: z.array(z.string().max(50)).max(15).optional(),
  deliveryTime: z.number().int().positive().optional(),
  revisions: z.number().int().min(0).optional(),
  skillIds: z.array(z.number().int().positive()).max(20).optional(),
});
const updateSchema = createSchema.partial();
const idParam = z.object({ id: z.coerce.number().int().positive() });
const slugParam = z.object({ slug: z.string().min(1) });

const packageSchema = z.object({
  name: z.string().min(1).max(50),
  description: z.string().min(1).max(500),
  price: z.number().positive(),
  deliveryDays: z.number().int().positive(),
  revisions: z.number().int().min(0).default(0),
  features: z.array(z.string().max(200)).max(20).optional(),
});

const faqSchema = z.object({
  question: z.string().min(5).max(500),
  answer: z.string().min(5).max(5000),
  sortOrder: z.number().int().min(0).default(0),
});

const requirementSchema = z.object({
  question: z.string().min(5).max(500),
  type: z.enum(['text', 'select', 'multiselect', 'file']).default('text'),
  required: z.boolean().default(false),
  options: z.array(z.string().max(200)).optional(),
  placeholder: z.string().max(200).optional(),
  sortOrder: z.number().int().min(0).default(0),
});

const router = Router();

// Public
router.get('/', ctrl.browseServices);
router.get('/mine', authMiddleware, ctrl.getMyServices);
router.get('/:slug', validateParams(slugParam), ctrl.getServiceBySlug);

// Owner CRUD
router.post('/', authMiddleware, validateBody(createSchema), ctrl.createService);
router.patch('/:id', authMiddleware, validateParams(idParam), validateBody(updateSchema), ctrl.updateService);
router.post('/:id/publish', authMiddleware, validateParams(idParam), ctrl.publishService);
router.post('/:id/pause', authMiddleware, validateParams(idParam), ctrl.pauseService);
router.post('/:id/archive', authMiddleware, validateParams(idParam), ctrl.archiveService);

// Packages
router.get('/:id/packages', validateParams(idParam), ctrl.listPackages);
router.post('/:id/packages', authMiddleware, validateParams(idParam), validateBody(packageSchema), ctrl.createPackage);
router.patch('/:id/packages/:packageId', authMiddleware, ctrl.updatePackage);
router.delete('/:id/packages/:packageId', authMiddleware, ctrl.deletePackage);

// FAQs
router.get('/:id/faqs', validateParams(idParam), ctrl.listFaqs);
router.post('/:id/faqs', authMiddleware, validateParams(idParam), validateBody(faqSchema), ctrl.createFaq);
router.patch('/:id/faqs/:faqId', authMiddleware, ctrl.updateFaq);
router.delete('/:id/faqs/:faqId', authMiddleware, ctrl.deleteFaq);

// Requirements
router.get('/:id/requirements', validateParams(idParam), ctrl.listRequirements);
router.post('/:id/requirements', authMiddleware, validateParams(idParam), validateBody(requirementSchema), ctrl.createRequirement);

export { router as serviceRoutes };
