import { Request, Response, NextFunction } from 'express';
import * as invoiceService from '../services/invoice.service.js';
import * as pdfService from '../services/pdf.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * Get all invoices
 * GET /api/invoices
 */
export async function getInvoices(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { from, to } = req.query;

        const fromDate = from ? new Date(from as string) : undefined;
        const toDate = to ? new Date(to as string) : undefined;

        const invoices = await invoiceService.getInvoices(userId, fromDate, toDate);

        sendSuccess(res, invoices);
    } catch (error) {
        next(error);
    }
}

/**
 * Get invoice by ID
 * GET /api/invoices/:id
 */
export async function getInvoiceById(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const invoice = await invoiceService.getInvoiceById(userId, id);

        sendSuccess(res, invoice);
    } catch (error) {
        next(error);
    }
}

/**
 * Create new invoice
 * POST /api/invoices
 */
export async function createInvoice(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { customerId, invoiceDate, lineItems, status } = req.body;

        const invoice = await invoiceService.createInvoice(userId, {
            customerId,
            invoiceDate: new Date(invoiceDate),
            lineItems,
            status,
        });

        sendSuccess(res, invoice, 'Invoice created successfully', 201);
    } catch (error) {
        next(error);
    }
}

/**
 * Update invoice
 * PUT /api/invoices/:id
 */
export async function updateInvoice(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;
        const { customerId, invoiceDate, lineItems, status } = req.body;

        const updateData: any = {};
        if (customerId) updateData.customerId = customerId;
        if (invoiceDate) updateData.invoiceDate = new Date(invoiceDate);
        if (lineItems) updateData.lineItems = lineItems;
        if (status) updateData.status = status;

        const invoice = await invoiceService.updateInvoice(userId, id, updateData);

        sendSuccess(res, invoice, 'Invoice updated successfully');
    } catch (error) {
        next(error);
    }
}

/**
 * Delete invoice
 * DELETE /api/invoices/:id
 */
export async function deleteInvoice(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const result = await invoiceService.deleteInvoice(userId, id);

        sendSuccess(res, result);
    } catch (error) {
        next(error);
    }
}

/**
 * Download invoice as PDF
 * GET /api/invoices/:id/pdf
 */
export async function downloadInvoicePDF(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const invoice = await invoiceService.getInvoiceById(userId, id);

        // Convert Decimal to number for PDF generation
        const invoiceData = {
            invoiceNumber: invoice.invoiceNumber,
            invoiceDate: invoice.invoiceDate,
            user: invoice.user,
            customer: {
                name: invoice.customer.name,
                address: invoice.customer.address,
                gstNumber: invoice.customer.gstNumber,
            },
            lineItems: invoice.lineItems.map(item => ({
                description: item.description,
                quantity: Number(item.quantity),
                rate: Number(item.rate),
                gstPercent: Number(item.gstPercent),
                amount: Number(item.amount),
                gstAmount: Number(item.gstAmount),
            })),
            subtotal: Number(invoice.subtotal),
            cgst: Number(invoice.cgst),
            sgst: Number(invoice.sgst),
            igst: Number(invoice.igst),
            total: Number(invoice.total),
        };

        const pdfBuffer = await pdfService.generateInvoicePDF(invoiceData);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`
        );
        res.send(pdfBuffer);
    } catch (error) {
        next(error);
    }
}
