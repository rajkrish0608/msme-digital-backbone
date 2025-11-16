import { Router } from 'express';
import * as gstController from '../controllers/gst.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All GST routes require authentication
router.use(authenticate);

router.get('/summary', gstController.getGSTSummary);
router.get('/summary/current-month', gstController.getCurrentMonthGSTSummary);
router.get('/summary/current-quarter', gstController.getCurrentQuarterGSTSummary);
router.get('/export', gstController.exportGSTSummary);

export default router;
