import { Request, Response, NextFunction } from 'express';
import * as insightsService from '../services/insights.ai.service.js';
import { sendSuccess } from '../utils/response.util.js';

export async function getAIInsights(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const insights = await insightsService.generateAIInsights(userId);
        sendSuccess(res, insights);
    } catch (error) {
        next(error);
    }
}
