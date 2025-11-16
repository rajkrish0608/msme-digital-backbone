import { PrismaClient } from '@prisma/client';
import { calculateGSTSummary } from './gst.service.js';

const prisma = new PrismaClient();

export interface GSTFilingPreview {
    period: { from: string; to: string };
    gstr1: {
        b2bInvoices: any[];
        b2cInvoices: any[];
        totalTaxableValue: number;
        totalTax: number;
    };
    gstr3b: {
        outwardSupplies: number;
        inwardSupplies: number;
        inputTaxCredit: number;
        netTaxPayable: number;
        interestPayable: number;
    };
    validationFlags: {
        type: 'error' | 'warning' | 'info';
        message: string;
    }[];
    readyToFile: boolean;
}

/**
 * Generate GST filing preview with validation
 */
export async function generateGSTFilingPreview(
    userId: string,
    fromDate: Date,
    toDate: Date
): Promise<GSTFilingPreview> {
    // Get GST summary
    const gstSummary = await calculateGSTSummary(userId, fromDate, toDate);

    // Get invoices for GSTR-1
    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: { gte: fromDate, lte: toDate },
            status: { in: ['ISSUED', 'PAID'] },
        },
        include: {
            customer: true,
            lineItems: true,
        },
        orderBy: { invoiceDate: 'asc' },
    });

    // Separate B2B and B2C invoices
    const b2bInvoices = invoices.filter(inv => inv.customer.gstNumber);
    const b2cInvoices = invoices.filter(inv => !inv.customer.gstNumber);

    // Get expenses for input tax credit
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: { gte: fromDate, lte: toDate },
            gstApplicable: true,
        },
    });

    const totalInputTaxCredit = expenses.reduce((sum, exp) => sum + exp.gstAmount, 0);

    // Calculate GSTR-3B values
    const gstr3b = {
        outwardSupplies: gstSummary.outwardSupplies,
        inwardSupplies: expenses.reduce((sum, exp) => sum + exp.amount, 0),
        inputTaxCredit: totalInputTaxCredit,
        netTaxPayable: gstSummary.netGSTPayable,
        interestPayable: calculateInterest(gstSummary.netGSTPayable, toDate),
    };

    // Perform validations
    const validationFlags = performGSTValidations(
        invoices,
        expenses,
        gstSummary,
        b2bInvoices,
        b2cInvoices
    );

    // Determine if ready to file
    const hasErrors = validationFlags.some(flag => flag.type === 'error');
    const readyToFile = !hasErrors && invoices.length > 0;

    return {
        period: {
            from: fromDate.toISOString().split('T')[0],
            to: toDate.toISOString().split('T')[0],
        },
        gstr1: {
            b2bInvoices: b2bInvoices.map(formatInvoiceForGSTR1),
            b2cInvoices: b2cInvoices.map(formatInvoiceForGSTR1),
            totalTaxableValue: gstSummary.outwardSupplies,
            totalTax: gstSummary.breakdown.cgst + gstSummary.breakdown.sgst + gstSummary.breakdown.igst,
        },
        gstr3b,
        validationFlags,
        readyToFile,
    };
}

function formatInvoiceForGSTR1(invoice: any) {
    return {
        invoiceNumber: invoice.invoiceNumber,
        invoiceDate: invoice.invoiceDate,
        customerName: invoice.customer.name,
        customerGSTIN: invoice.customer.gstNumber,
        placeOfSupply: invoice.customer.address,
        taxableValue: invoice.subtotal,
        cgst: invoice.cgst,
        sgst: invoice.sgst,
        igst: invoice.igst,
        totalValue: invoice.total,
    };
}

function performGSTValidations(
    invoices: any[],
    expenses: any[],
    gstSummary: any,
    b2bInvoices: any[],
    b2cInvoices: any[]
): { type: 'error' | 'warning' | 'info'; message: string }[] {
    const flags: { type: 'error' | 'warning' | 'info'; message: string }[] = [];

    // Check for missing GST numbers in B2B invoices
    const b2bWithoutGST = b2bInvoices.filter(inv => !inv.customer.gstNumber);
    if (b2bWithoutGST.length > 0) {
        flags.push({
            type: 'error',
            message: `${b2bWithoutGST.length} B2B invoice(s) missing customer GSTIN`,
        });
    }

    // Check for invoices without GST
    const invoicesWithoutGST = invoices.filter(
        inv => inv.cgst === 0 && inv.sgst === 0 && inv.igst === 0
    );
    if (invoicesWithoutGST.length > 0) {
        flags.push({
            type: 'warning',
            message: `${invoicesWithoutGST.length} invoice(s) without GST. Verify if exempt supplies.`,
        });
    }

    // Check for high ITC claim
    const itcPercentage = gstSummary.outwardSupplies > 0
        ? (gstSummary.inputGST / gstSummary.outwardSupplies) * 100
        : 0;

    if (itcPercentage > 80) {
        flags.push({
            type: 'warning',
            message: `High ITC claim detected (${itcPercentage.toFixed(1)}% of outward supplies). May attract scrutiny.`,
        });
    }

    // Check for GST mismatch
    const totalOutputGST = gstSummary.breakdown.cgst + gstSummary.breakdown.sgst + gstSummary.breakdown.igst;
    const calculatedGST = invoices.reduce((sum, inv) => sum + inv.cgst + inv.sgst + inv.igst, 0);

    if (Math.abs(totalOutputGST - calculatedGST) > 1) {
        flags.push({
            type: 'error',
            message: 'GST calculation mismatch detected. Review invoice calculations.',
        });
    }

    // Check for missing expense documentation
    const expensesWithoutBills = expenses.filter(exp => !exp.billImageUrl);
    if (expensesWithoutBills.length > 0) {
        flags.push({
            type: 'info',
            message: `${expensesWithoutBills.length} expense(s) without bill documentation.`,
        });
    }

    // Check for round-off errors
    invoices.forEach(invoice => {
        const calculatedTotal = invoice.subtotal + invoice.cgst + invoice.sgst + invoice.igst;
        if (Math.abs(calculatedTotal - invoice.total) > 1) {
            flags.push({
                type: 'warning',
                message: `Invoice ${invoice.invoiceNumber} has calculation discrepancy.`,
            });
        }
    });

    // Success message if no issues
    if (flags.length === 0) {
        flags.push({
            type: 'info',
            message: 'All validations passed. Ready to file GST returns.',
        });
    }

    return flags;
}

function calculateInterest(netTaxPayable: number, toDate: Date): number {
    // Calculate interest if filing is late
    const now = new Date();
    const filingDeadline = new Date(toDate);
    filingDeadline.setMonth(filingDeadline.getMonth() + 1);
    filingDeadline.setDate(20); // 20th of next month

    if (now > filingDeadline && netTaxPayable > 0) {
        const delayDays = Math.floor((now.getTime() - filingDeadline.getTime()) / (1000 * 60 * 60 * 24));
        const interestRate = 0.18 / 365; // 18% per annum
        return netTaxPayable * interestRate * delayDays;
    }

    return 0;
}

/**
 * Get GST filing history
 */
export async function getGSTFilingHistory(userId: string) {
    // Mock: In production, this would fetch actual filing records
    const months = [];
    const now = new Date();

    for (let i = 0; i < 6; i++) {
        const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);

        const summary = await calculateGSTSummary(userId, month, endOfMonth);

        months.push({
            month: month.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
            outwardSupplies: summary.outwardSupplies,
            inputGST: summary.inputGST,
            netGSTPayable: summary.netGSTPayable,
            filed: i > 1, // Mock: assume last 2 months not filed yet
            filedDate: i > 1 ? null : new Date(month.getFullYear(), month.getMonth() + 1, 15),
        });
    }

    return months;
}
