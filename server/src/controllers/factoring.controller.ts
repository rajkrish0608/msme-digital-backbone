import { Request, Response, NextFunction } from 'express';
import * as factoringService from '../services/factoring.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Get factoring options for an invoice
 * GET /api/factoring/options/:invoiceId
 */
export async function getFactoringOptions(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { invoiceId } = req.params;

        const options = await factoringService.calculateFactoringOptions(userId, invoiceId);
        sendSuccess(res, options);
    } catch (error) {
        next(error);
    }
}

/**
 * Apply for invoice factoring
 * POST /api/factoring/apply
 */
export async function applyForFactoring(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { invoiceId, requestedAmount } = req.body;

        const request = await factoringService.applyForFactoring(userId, {
            invoiceId,
            requestedAmount: parseFloat(requestedAmount),
        });

        sendSuccess(res, request, 'Factoring request submitted successfully', 201);
    } catch (error) {
        next(error);
    }
}

/**
 * Get all factoring requests
 * GET /api/factoring/requests
 */
export async function getFactoringRequests(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const requests = await factoringService.getFactoringRequests(userId);
        sendSuccess(res, requests);
    } catch (error) {
        next(error);
    }
}

/**
 * Get eligible invoices for factoring
 * GET /api/factoring/eligible
 */
export async function getEligibleInvoices(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const invoices = await factoringService.getEligibleInvoices(userId);
        sendSuccess(res, invoices);
    } catch (error) {
        next(error);
    }
}
