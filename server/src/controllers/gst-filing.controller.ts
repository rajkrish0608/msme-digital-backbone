import { Request, Response, NextFunction } from 'express';
import * as gstFilingService from '../services/gst-filing.service.js';
import { sendSuccess } from '../utils/response.util.js';

export async function getFilingPreview(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to } = req.query;

        if (!from || !to) {
            throw new Error('Both from and to dates are required');
        }

        const fromDate = new Date(from as string);
        const toDate = new Date(to as string);

        const preview = await gstFilingService.generateGSTFilingPreview(userId, fromDate, toDate);
        sendSuccess(res, preview);
    } catch (error) {
        next(error);
    }
}

export async function getFilingHistory(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const history = await gstFilingService.getGSTFilingHistory(userId);
        sendSuccess(res, history);
    } catch (error) {
        next(error);
    }
}
