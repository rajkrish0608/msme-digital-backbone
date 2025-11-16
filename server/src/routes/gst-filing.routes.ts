import { Router } from 'express';
import * as gstFilingController from '../controllers/gst-filing.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/filing-preview', gstFilingController.getFilingPreview);
router.get('/filing-history', gstFilingController.getFilingHistory);

export default router;
