import { Router } from 'express';
import * as healthController from './health.controller.js';

const router = Router();

router.get('/', healthController.health);
router.get('/ready', healthController.readiness);
router.get('/live', healthController.liveness);

export { router as healthRoutes };
