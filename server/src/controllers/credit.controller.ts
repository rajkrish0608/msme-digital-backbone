import { Request, Response, NextFunction } from 'express';
import * as creditService from '../services/credit.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Get credit score for the authenticated user
 * GET /api/credit/score
 */
export async function getCreditScore(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        const creditScore = await creditService.getCreditScore(userId);

        sendSuccess(res, creditScore);
    } catch (error) {
        next(error);
    }
}
