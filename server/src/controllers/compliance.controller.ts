import { Request, Response, NextFunction } from 'express';
import * as complianceService from '../services/compliance.service.js';
import { sendSuccess } from '../utils/response.util.js';

export async function getComplianceScore(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const score = await complianceService.calculateComplianceScore(userId);
        sendSuccess(res, score);
    } catch (error) {
        next(error);
    }
}

export async function getComplianceHistory(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const months = parseInt(req.query.months as string) || 6;
        const history = await complianceService.getComplianceHistory(userId, months);
        sendSuccess(res, history);
    } catch (error) {
        next(error);
    }
}
