import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All dashboard routes require authentication
router.use(authenticate);

router.get('/summary', dashboardController.getDashboardSummary);

export default router;
