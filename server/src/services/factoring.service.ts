import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/response.util.js';

const prisma = new PrismaClient();

export interface FactoringOption {
    invoiceId: string;
    invoiceNumber: string;
    invoiceAmount: number;
    eligibleAmount: number;
    discountRate: number;
    disbursementAmount: number;
    estimatedDisbursementDays: number;
}

export interface FactoringApplication {
    invoiceId: string;
    requestedAmount: number;
}

/**
 * Calculate factoring options for an invoice
 */
export async function calculateFactoringOptions(
    userId: string,
    invoiceId: string
): Promise<FactoringOption> {
    const invoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
        include: { customer: true },
    });

    if (!invoice) {
        throw new NotFoundError('Invoice not found');
    }

    if (invoice.paymentStatus === 'PAID') {
        throw new Error('Invoice already paid');
    }

    // Calculate eligible amount (typically 70-90% of invoice value)
    const eligibilityRate = 0.80; // 80% of invoice value
    const eligibleAmount = invoice.total * eligibilityRate;

    // Calculate discount rate based on invoice age and customer history
    const discountRate = calculateDiscountRate(invoice);

    // Calculate disbursement amount
    const disbursementAmount = eligibleAmount * (1 - discountRate / 100);

    // Estimate disbursement time (1-3 days typically)
    const estimatedDisbursementDays = 2;

    return {
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        invoiceAmount: invoice.total,
        eligibleAmount,
        discountRate,
        disbursementAmount,
        estimatedDisbursementDays,
    };
}

/**
 * Apply for invoice factoring
 */
export async function applyForFactoring(
    userId: string,
    application: FactoringApplication
) {
    const { invoiceId, requestedAmount } = application;

    // Get factoring options
    const options = await calculateFactoringOptions(userId, invoiceId);

    if (requestedAmount > options.eligibleAmount) {
        throw new Error(`Requested amount exceeds eligible amount of ₹${options.eligibleAmount}`);
    }

    // Create factoring request
    const factoringRequest = await prisma.factoringRequest.create({
        data: {
            userId,
            invoiceId,
            requestedAmount,
            eligibleAmount: options.eligibleAmount,
            discountRate: options.discountRate,
            disbursementAmount: requestedAmount * (1 - options.discountRate / 100),
            status: 'PENDING',
        },
        include: {
            invoice: {
                include: {
                    customer: true,
                },
            },
        },
    });

    return factoringRequest;
}

/**
 * Get all factoring requests for a user
 */
export async function getFactoringRequests(userId: string) {
    const requests = await prisma.factoringRequest.findMany({
        where: { userId },
        include: {
            invoice: {
                include: {
                    customer: true,
                },
            },
        },
        orderBy: { appliedDate: 'desc' },
    });

    return requests;
}

/**
 * Get eligible invoices for factoring
 */
export async function getEligibleInvoices(userId: string) {
    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            status: 'ISSUED',
            paymentStatus: { in: ['UNPAID', 'PARTIALLY_PAID'] },
        },
        include: {
            customer: true,
        },
        orderBy: { invoiceDate: 'desc' },
    });

    return invoices;
}

/**
 * Calculate discount rate based on various factors
 */
function calculateDiscountRate(invoice: any): number {
    let baseRate = 2.5; // Base 2.5% discount

    // Factor 1: Invoice age
    const invoiceAge = Math.floor(
        (new Date().getTime() - new Date(invoice.invoiceDate).getTime()) / (1000 * 60 * 60 * 24)
    );

    if (invoiceAge > 60) {
        baseRate += 1.5; // Add 1.5% for old invoices
    } else if (invoiceAge > 30) {
        baseRate += 0.75;
    }

    // Factor 2: Invoice amount (larger invoices get better rates)
    if (invoice.total > 500000) {
        baseRate -= 0.5;
    } else if (invoice.total < 50000) {
        baseRate += 0.5;
    }

    // Factor 3: Payment status
    if (invoice.paymentStatus === 'PARTIALLY_PAID') {
        baseRate -= 0.25; // Better rate for partially paid
    }

    // Ensure rate is within reasonable bounds
    return Math.max(1.5, Math.min(5.0, baseRate));
}

/**
 * Approve factoring request (admin function)
 */
export async function approveFactoringRequest(requestId: string) {
    const request = await prisma.factoringRequest.update({
        where: { id: requestId },
        data: {
            status: 'APPROVED',
            approvedDate: new Date(),
        },
    });

    return request;
}

/**
 * Disburse factoring amount (admin function)
 */
export async function disburseFactoring(requestId: string) {
    const request = await prisma.factoringRequest.update({
        where: { id: requestId },
        data: {
            status: 'DISBURSED',
            disbursedDate: new Date(),
        },
    });

    // Update invoice payment status
    await prisma.invoice.update({
        where: { id: request.invoiceId },
        data: {
            paymentStatus: 'FACTORED',
        },
    });

    return request;
}
