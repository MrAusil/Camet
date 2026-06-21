import { Router } from 'express';
import * as ctrl from './review.controller.js';
import { authMiddleware, validateBody, validateParams } from '../../api/middlewares/index.js';
import { z } from 'zod';

const createSchema = z.object({
  orderId: z.number().int().positive(),
  rating: z.number().min(1).max(5),
  communication: z.number().min(0).max(5).optional(),
  quality: z.number().min(0).max(5).optional(),
  delivery: z.number().min(0).max(5).optional(),
  professionalism: z.number().min(0).max(5).optional(),
  value: z.number().min(0).max(5).optional(),
  comment: z.string().max(5000).optional(),
});
const idParam = z.object({ id: z.coerce.number().int().positive() });
const userIdParam = z.object({ userId: z.coerce.number().int().positive() });
const serviceIdParam = z.object({ serviceId: z.coerce.number().int().positive() });

const router = Router();

router.post('/', authMiddleware, validateBody(createSchema), ctrl.createReview);
router.get('/user/:userId', validateParams(userIdParam), ctrl.getReviewsByUser);
router.get('/service/:serviceId', validateParams(serviceIdParam), ctrl.getReviewsByService);
router.get('/:id', validateParams(idParam), ctrl.getReviewById);

export { router as reviewRoutes };
