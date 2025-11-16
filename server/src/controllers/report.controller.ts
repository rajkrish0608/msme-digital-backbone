import { Request, Response, NextFunction } from 'express';
import * as reportService from '../services/report.service.js';

export async function getMSMEHealthReport(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const pdfBuffer = await reportService.generateMSMEHealthReport(userId);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="msme-health-report.pdf"');
        res.send(pdfBuffer);
    } catch (error) {
        next(error);
    }
}
