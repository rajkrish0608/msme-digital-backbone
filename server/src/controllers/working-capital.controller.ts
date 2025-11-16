import { Request, Response, NextFunction } from 'express';
import * as workingCapitalService from '../services/working-capital.service.js';
import { sendSuccess } from '../utils/response.util.js';

export async function getWorkingCapitalPrediction(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const prediction = await workingCapitalService.predictWorkingCapital(userId);
        sendSuccess(res, prediction);
    } catch (error) {
        next(error);
    }
}

export async function getWorkingCapitalMetrics(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const metrics = await workingCapitalService.getWorkingCapitalMetrics(userId);
        sendSuccess(res, metrics);
    } catch (error) {
        next(error);
    }
}
