import { Router } from 'express';
import * as complianceController from '../controllers/compliance.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/score', complianceController.getComplianceScore);
router.get('/history', complianceController.getComplianceHistory);

export default router;
