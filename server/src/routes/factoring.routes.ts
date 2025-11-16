import { Router } from 'express';
import * as factoringController from '../controllers/factoring.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/eligible', factoringController.getEligibleInvoices);
router.get('/requests', factoringController.getFactoringRequests);
router.get('/options/:invoiceId', factoringController.getFactoringOptions);
router.post('/apply', factoringController.applyForFactoring);

export default router;
