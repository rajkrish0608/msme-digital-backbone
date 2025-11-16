import { Router } from 'express';
import * as insightsController from '../controllers/insights.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/ai', insightsController.getAIInsights);

export default router;
