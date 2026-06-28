import { Router } from 'express';
import * as ctrl from './invoice.controller.js';
import { authMiddleware } from '../../api/middlewares/index.js';
const router = Router();
router.use(authMiddleware);
router.get('/', ctrl.getMyInvoices);
router.get('/number/:invoiceNumber', ctrl.getInvoiceByNumber);
router.get('/order/:orderId', ctrl.getInvoiceByOrder);
export { router as invoiceRoutes };
