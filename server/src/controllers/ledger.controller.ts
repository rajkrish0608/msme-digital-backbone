import { Request, Response, NextFunction } from 'express';
import * as ledgerService from '../services/ledger.service.js';
import { sendSuccess } from '../utils/response.util.js';

export async function getLedger(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to } = req.query;

        const fromDate = from ? new Date(from as string) : undefined;
        const toDate = to ? new Date(to as string) : undefined;

        const ledger = await ledgerService.getLedger(userId, fromDate, toDate);
        sendSuccess(res, ledger);
    } catch (error) {
        next(error);
    }
}

export async function getTrialBalance(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const trialBalance = await ledgerService.getTrialBalance(userId);
        sendSuccess(res, trialBalance);
    } catch (error) {
        next(error);
    }
}

export async function autoGenerateEntries(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const result = await ledgerService.autoGenerateLedgerEntries(userId);
        sendSuccess(res, result);
    } catch (error) {
        next(error);
    }
}
