import { Router } from 'express';
import * as ledgerController from '../controllers/ledger.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', ledgerController.getLedger);
router.get('/trial-balance', ledgerController.getTrialBalance);
router.post('/auto-generate', ledgerController.autoGenerateEntries);

export default router;
