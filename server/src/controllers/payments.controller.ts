import { Request, Response, NextFunction } from 'express';
import * as paymentsService from '../services/payments.service.js';
import { sendSuccess } from '../utils/response.util.js';

export async function simulatePayment(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { amount, upiId, invoiceId, description } = req.body;

        const transaction = await paymentsService.simulateUPIPayment(userId, {
            amount: parseFloat(amount),
            upiId,
            invoiceId,
            description,
        });

        sendSuccess(res, transaction, 'Payment simulated successfully', 201);
    } catch (error) {
        next(error);
    }
}

export async function getPaymentHistory(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to } = req.query;

        const fromDate = from ? new Date(from as string) : undefined;
        const toDate = to ? new Date(to as string) : undefined;

        const transactions = await paymentsService.getUPITransactions(userId, fromDate, toDate);
        sendSuccess(res, transactions);
    } catch (error) {
        next(error);
    }
}

export async function generateQRCode(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const qrCode = await paymentsService.generateUPIQRCode(userId);
        sendSuccess(res, qrCode);
    } catch (error) {
        next(error);
    }
}

export async function getPaymentAnalytics(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const analytics = await paymentsService.getPaymentAnalytics(userId);
        sendSuccess(res, analytics);
    } catch (error) {
        next(error);
    }
}
