import { Router } from 'express';
import * as workingCapitalController from '../controllers/working-capital.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/prediction', workingCapitalController.getWorkingCapitalPrediction);
router.get('/metrics', workingCapitalController.getWorkingCapitalMetrics);

export default router;
