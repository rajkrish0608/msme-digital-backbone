import { Router } from 'express';
import * as paymentsController from '../controllers/payments.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/simulate', paymentsController.simulatePayment);
router.get('/history', paymentsController.getPaymentHistory);
router.get('/qr-code', paymentsController.generateQRCode);
router.get('/analytics', paymentsController.getPaymentAnalytics);

export default router;
