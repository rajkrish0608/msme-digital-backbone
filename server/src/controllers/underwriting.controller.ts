import { Request, Response, NextFunction } from 'express';
import * as underwritingService from '../services/underwriting.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Perform underwriting assessment
 * GET /api/credit/underwrite
 */
export async function performUnderwriting(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const result = await underwritingService.performUnderwriting({ userId });
        sendSuccess(res, result);
    } catch (error) {
        next(error);
    }
}
