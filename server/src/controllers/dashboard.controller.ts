import { Request, Response, NextFunction } from 'express';
import * as analyticsService from '../services/analytics.service.js';
import * as predictionService from '../services/prediction.service.js';
import * as insightsService from '../services/insights.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Get dashboard summary
 * GET /api/dashboard/summary
 */
export async function getDashboardSummary(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        // Get current month metrics
        const currentMonth = await analyticsService.getCurrentMonthMetrics(userId);

        // Get 6-month historical data for chart
        const chartData = await analyticsService.getMonthlyData(userId, 6);

        // Generate cashflow prediction
        const prediction = predictionService.predictNextMonth(chartData);

        // Generate insights
        const insights = await insightsService.generateInsights(userId);

        const summary = {
            currentMonth,
            chartData,
            prediction,
            insights,
        };

        sendSuccess(res, summary);
    } catch (error) {
        next(error);
    }
}
