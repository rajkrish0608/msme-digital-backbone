import { Router } from 'express';
import * as expenseController from '../controllers/expense.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateExpense } from '../middleware/validation.middleware.js';

const router = Router();

// All expense routes require authentication
router.use(authenticate);

// Summary must come before :id route
router.get('/summary', expenseController.getExpenseSummary);

// OCR upload endpoint
router.post(
    '/ocr-upload',
    expenseController.uploadMiddleware,
    expenseController.uploadBillForOCR
);

// CRUD endpoints
router.get('/', expenseController.getExpenses);
router.get('/:id', expenseController.getExpenseById);
router.post('/', validateExpense, expenseController.createExpense);
router.put('/:id', expenseController.updateExpense);
router.delete('/:id', expenseController.deleteExpense);

export default router;
