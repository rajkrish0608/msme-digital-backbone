import { PrismaClient, InvoiceStatus } from '@prisma/client';
import { NotFoundError } from '../utils/response.util.js';

const prisma = new PrismaClient();

export interface InvoiceLineItemInput {
    description: string;
    quantity: number;
    rate: number;
    gstPercent: number;
}

export interface CreateInvoiceInput {
    customerId: string;
    invoiceDate: Date;
    lineItems: InvoiceLineItemInput[];
    status?: InvoiceStatus;
}

export interface UpdateInvoiceInput {
    customerId?: string;
    invoiceDate?: Date;
    lineItems?: InvoiceLineItemInput[];
    status?: InvoiceStatus;
}

/**
 * Calculate line item amounts
 */
function calculateLineItem(item: InvoiceLineItemInput) {
    const amount = item.quantity * item.rate;
    const gstAmount = (amount * item.gstPercent) / 100;
    return {
        ...item,
        amount,
        gstAmount,
    };
}

/**
 * Calculate invoice totals
 */
function calculateInvoiceTotals(lineItems: InvoiceLineItemInput[]) {
    const calculatedItems = lineItems.map(calculateLineItem);

    const subtotal = calculatedItems.reduce((sum, item) => sum + item.amount, 0);
    const totalGst = calculatedItems.reduce((sum, item) => sum + item.gstAmount, 0);

    // For simplicity, split GST equally between CGST and SGST (intra-state)
    // In production, this would depend on customer location
    const cgst = totalGst / 2;
    const sgst = totalGst / 2;
    const igst = 0; // Inter-state GST

    const total = subtotal + totalGst;

    return {
        calculatedItems,
        subtotal,
        cgst,
        sgst,
        igst,
        total,
    };
}

/**
 * Generate unique invoice number
 */
async function generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const lastInvoice = await prisma.invoice.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { invoiceNumber: true },
    });

    let nextNumber = 1001;
    if (lastInvoice) {
        const match = lastInvoice.invoiceNumber.match(/INV-\d{4}-(\d+)/);
        if (match) {
            nextNumber = parseInt(match[1]) + 1;
        }
    }

    return `INV-${year}-${String(nextNumber).padStart(4, '0')}`;
}

/**
 * Create a new invoice
 */
export async function createInvoice(userId: string, input: CreateInvoiceInput) {
    const { calculatedItems, subtotal, cgst, sgst, igst, total } =
        calculateInvoiceTotals(input.lineItems);

    const invoiceNumber = await generateInvoiceNumber();

    const invoice = await prisma.invoice.create({
        data: {
            invoiceNumber,
            userId,
            customerId: input.customerId,
            invoiceDate: input.invoiceDate,
            subtotal,
            cgst,
            sgst,
            igst,
            total,
            status: input.status || 'DRAFT',
            lineItems: {
                create: calculatedItems,
            },
        },
        include: {
            lineItems: true,
            customer: true,
        },
    });

    return invoice;
}

/**
 * Get all invoices for a user with optional date filtering
 */
export async function getInvoices(
    userId: string,
    fromDate?: Date,
    toDate?: Date
) {
    const where: any = { userId };

    if (fromDate || toDate) {
        where.invoiceDate = {};
        if (fromDate) where.invoiceDate.gte = fromDate;
        if (toDate) where.invoiceDate.lte = toDate;
    }

    const invoices = await prisma.invoice.findMany({
        where,
        include: {
            customer: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            lineItems: true,
        },
        orderBy: { invoiceDate: 'desc' },
    });

    return invoices;
}

/**
 * Get a single invoice by ID
 */
export async function getInvoiceById(userId: string, invoiceId: string) {
    const invoice = await prisma.invoice.findFirst({
        where: {
            id: invoiceId,
            userId,
        },
        include: {
            customer: true,
            lineItems: true,
            user: {
                select: {
                    businessName: true,
                    gstNumber: true,
                    email: true,
                },
            },
        },
    });

    if (!invoice) {
        throw new NotFoundError('Invoice not found');
    }

    return invoice;
}

/**
 * Update an invoice
 */
export async function updateInvoice(
    userId: string,
    invoiceId: string,
    input: UpdateInvoiceInput
) {
    // Verify invoice exists and belongs to user
    const existingInvoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
    });

    if (!existingInvoice) {
        throw new NotFoundError('Invoice not found');
    }

    // If line items are being updated, recalculate totals
    let updateData: any = {};

    if (input.lineItems) {
        const { calculatedItems, subtotal, cgst, sgst, igst, total } =
            calculateInvoiceTotals(input.lineItems);

        // Delete existing line items and create new ones
        await prisma.invoiceLineItem.deleteMany({
            where: { invoiceId },
        });

        updateData = {
            subtotal,
            cgst,
            sgst,
            igst,
            total,
            lineItems: {
                create: calculatedItems,
            },
        };
    }

    if (input.customerId) updateData.customerId = input.customerId;
    if (input.invoiceDate) updateData.invoiceDate = input.invoiceDate;
    if (input.status) updateData.status = input.status;

    const invoice = await prisma.invoice.update({
        where: { id: invoiceId },
        data: updateData,
        include: {
            lineItems: true,
            customer: true,
        },
    });

    return invoice;
}

/**
 * Delete an invoice
 */
export async function deleteInvoice(userId: string, invoiceId: string) {
    const invoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
    });

    if (!invoice) {
        throw new NotFoundError('Invoice not found');
    }

    await prisma.invoice.delete({
        where: { id: invoiceId },
    });

    return { message: 'Invoice deleted successfully' };
}
