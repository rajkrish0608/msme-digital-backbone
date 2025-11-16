import { Request, Response, NextFunction } from 'express';
import * as expenseService from '../services/expense.service.js';
import * as ocrService from '../services/ocr.service.js';
import { sendSuccess } from '../utils/response.util.js';
import multer from 'multer';

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880'), // 5MB default
    },
    fileFilter: (_req, file, cb) => {
        // Accept images and PDFs
        if (
            file.mimetype.startsWith('image/') ||
            file.mimetype === 'application/pdf'
        ) {
            cb(null, true);
        } else {
            cb(new Error('Only image and PDF files are allowed'));
        }
    },
});

export const uploadMiddleware = upload.single('bill');

/**
 * Get all expenses
 * GET /api/expenses
 */
export async function getExpenses(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to } = req.query;

        const fromDate = from ? new Date(from as string) : undefined;
        const toDate = to ? new Date(to as string) : undefined;

        const expenses = await expenseService.getExpenses(userId, fromDate, toDate);

        sendSuccess(res, expenses);
    } catch (error) {
        next(error);
    }
}

/**
 * Get expense by ID
 * GET /api/expenses/:id
 */
export async function getExpenseById(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const expense = await expenseService.getExpenseById(userId, id);

        sendSuccess(res, expense);
    } catch (error) {
        next(error);
    }
}

/**
 * Create new expense
 * POST /api/expenses
 */
export async function createExpense(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const {
            vendorName,
            category,
            amount,
            gstAmount,
            gstApplicable,
            expenseDate,
            description,
        } = req.body;

        const expense = await expenseService.createExpense(userId, {
            vendorName,
            category,
            amount: parseFloat(amount),
            gstAmount: gstAmount ? parseFloat(gstAmount) : 0,
            gstApplicable: gstApplicable === true || gstApplicable === 'true',
            expenseDate: new Date(expenseDate),
            description,
        });

        sendSuccess(res, expense, 'Expense created successfully', 201);
    } catch (error) {
        next(error);
    }
}

/**
 * Update expense
 * PUT /api/expenses/:id
 */
export async function updateExpense(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;
        const updateData = req.body;

        if (updateData.amount) updateData.amount = parseFloat(updateData.amount);
        if (updateData.gstAmount) updateData.gstAmount = parseFloat(updateData.gstAmount);
        if (updateData.expenseDate) updateData.expenseDate = new Date(updateData.expenseDate);

        const expense = await expenseService.updateExpense(userId, id, updateData);

        sendSuccess(res, expense, 'Expense updated successfully');
    } catch (error) {
        next(error);
    }
}

/**
 * Delete expense
 * DELETE /api/expenses/:id
 */
export async function deleteExpense(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const result = await expenseService.deleteExpense(userId, id);

        sendSuccess(res, result);
    } catch (error) {
        next(error);
    }
}

/**
 * Get expense summary
 * GET /api/expenses/summary
 */
export async function getExpenseSummary(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to } = req.query;

        const fromDate = from ? new Date(from as string) : undefined;
        const toDate = to ? new Date(to as string) : undefined;

        const summary = await expenseService.getExpenseSummary(userId, fromDate, toDate);

        sendSuccess(res, summary);
    } catch (error) {
        next(error);
    }
}

/**
 * Upload bill and extract data using OCR
 * POST /api/expenses/ocr-upload
 */
export async function uploadBillForOCR(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        if (!req.file) {
            throw new Error('No file uploaded');
        }

        const ocrResult = await ocrService.extractBillData(
            req.file.buffer,
            req.file.originalname
        );

        sendSuccess(res, ocrResult, 'Bill data extracted successfully');
    } catch (error) {
        next(error);
    }
}
