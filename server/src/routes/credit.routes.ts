import { Router } from 'express';
import * as creditController from '../controllers/credit.controller.js';
import * as underwritingController from '../controllers/underwriting.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All credit routes require authentication
router.use(authenticate);

router.get('/score', creditController.getCreditScore);
router.get('/underwrite', underwritingController.performUnderwriting);

export default router;
