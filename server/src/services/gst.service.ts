import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface GSTSummary {
    period: {
        from: string;
        to: string;
    };
    outwardSupplies: number;
    inputGST: number;
    netGSTPayable: number;
    breakdown: {
        cgst: number;
        sgst: number;
        igst: number;
    };
}

/**
 * Calculate GST summary for a given date range
 */
export async function calculateGSTSummary(
    userId: string,
    fromDate: Date,
    toDate: Date
): Promise<GSTSummary> {
    // Get all invoices in the date range (outward supplies)
    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: {
                gte: fromDate,
                lte: toDate,
            },
        },
    });

    // Calculate total outward supplies and GST collected
    const outwardSupplies = invoices.reduce(
        (sum, invoice) => sum + Number(invoice.subtotal),
        0
    );

    const cgstCollected = invoices.reduce(
        (sum, invoice) => sum + Number(invoice.cgst),
        0
    );

    const sgstCollected = invoices.reduce(
        (sum, invoice) => sum + Number(invoice.sgst),
        0
    );

    const igstCollected = invoices.reduce(
        (sum, invoice) => sum + Number(invoice.igst),
        0
    );

    const totalGSTCollected = cgstCollected + sgstCollected + igstCollected;

    // Get all GST-applicable expenses in the date range (input GST)
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: {
                gte: fromDate,
                lte: toDate,
            },
            gstApplicable: true,
        },
    });

    const inputGST = expenses.reduce(
        (sum, expense) => sum + Number(expense.gstAmount),
        0
    );

    // Calculate net GST payable
    const netGSTPayable = totalGSTCollected - inputGST;

    return {
        period: {
            from: fromDate.toISOString().split('T')[0],
            to: toDate.toISOString().split('T')[0],
        },
        outwardSupplies,
        inputGST,
        netGSTPayable,
        breakdown: {
            cgst: cgstCollected,
            sgst: sgstCollected,
            igst: igstCollected,
        },
    };
}

/**
 * Get GST summary for current month
 */
export async function getCurrentMonthGSTSummary(userId: string): Promise<GSTSummary> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    return calculateGSTSummary(userId, startOfMonth, endOfMonth);
}

/**
 * Get GST summary for current quarter
 */
export async function getCurrentQuarterGSTSummary(userId: string): Promise<GSTSummary> {
    const now = new Date();
    const currentQuarter = Math.floor(now.getMonth() / 3);
    const startOfQuarter = new Date(now.getFullYear(), currentQuarter * 3, 1);
    const endOfQuarter = new Date(
        now.getFullYear(),
        currentQuarter * 3 + 3,
        0,
        23,
        59,
        59
    );

    return calculateGSTSummary(userId, startOfQuarter, endOfQuarter);
}

/**
 * Get GST summary for current financial year (April to March)
 */
export async function getCurrentFYGSTSummary(userId: string): Promise<GSTSummary> {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    // Financial year starts in April (month 3)
    const fyStartYear = currentMonth >= 3 ? currentYear : currentYear - 1;
    const startOfFY = new Date(fyStartYear, 3, 1); // April 1st
    const endOfFY = new Date(fyStartYear + 1, 2, 31, 23, 59, 59); // March 31st

    return calculateGSTSummary(userId, startOfFY, endOfFY);
}
