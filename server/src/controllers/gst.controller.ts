import { Request, Response, NextFunction } from 'express';
import * as gstService from '../services/gst.service.js';
import * as exportService from '../services/export.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Get GST summary for a date range
 * GET /api/gst/summary?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
export async function getGSTSummary(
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

        // Validate dates
        if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
            throw new Error('Invalid date format. Use YYYY-MM-DD');
        }

        if (fromDate > toDate) {
            throw new Error('From date must be before to date');
        }

        const summary = await gstService.calculateGSTSummary(userId, fromDate, toDate);

        sendSuccess(res, summary);
    } catch (error) {
        next(error);
    }
}

/**
 * Get current month GST summary
 * GET /api/gst/summary/current-month
 */
export async function getCurrentMonthGSTSummary(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const summary = await gstService.getCurrentMonthGSTSummary(userId);

        sendSuccess(res, summary);
    } catch (error) {
        next(error);
    }
}

/**
 * Get current quarter GST summary
 * GET /api/gst/summary/current-quarter
 */
export async function getCurrentQuarterGSTSummary(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const summary = await gstService.getCurrentQuarterGSTSummary(userId);

        sendSuccess(res, summary);
    } catch (error) {
        next(error);
    }
}

/**
 * Export GST summary
 * GET /api/gst/export?from=YYYY-MM-DD&to=YYYY-MM-DD&format=csv|json
 */
export async function exportGSTSummary(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to, format } = req.query;

        if (!from || !to) {
            throw new Error('Both from and to dates are required');
        }

        if (!format || (format !== 'csv' && format !== 'json')) {
            throw new Error('Format must be either csv or json');
        }

        const fromDate = new Date(from as string);
        const toDate = new Date(to as string);

        const summary = await gstService.calculateGSTSummary(userId, fromDate, toDate);

        let content: string;
        let contentType: string;

        if (format === 'csv') {
            content = exportService.exportGSTToCSV(summary);
            contentType = 'text/csv';
        } else {
            content = exportService.exportGSTToJSON(summary);
            contentType = 'application/json';
        }

        const filename = exportService.generateGSTExportFilename(
            format as 'csv' | 'json',
            from as string,
            to as string
        );

        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(content);
    } catch (error) {
        next(error);
    }
}
