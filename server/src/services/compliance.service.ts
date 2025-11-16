import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface ComplianceScore {
    month: string;
    year: number;
    invoiceTimeliness: number;
    gstCompliance: number;
    filingPunctuality: number;
    invoiceAccuracy: number;
    overallScore: number;
    issues: string[];
    recommendations: string[];
}

/**
 * Calculate compliance score for current month
 */
export async function calculateComplianceScore(userId: string): Promise<ComplianceScore> {
    const now = new Date();
    const month = now.toLocaleString('en-US', { month: 'long' });
    const year = now.getFullYear();

    // Get current month data
    const startOfMonth = new Date(year, now.getMonth(), 1);
    const endOfMonth = new Date(year, now.getMonth() + 1, 0, 23, 59, 59);

    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: { gte: startOfMonth, lte: endOfMonth },
        },
    });

    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: { gte: startOfMonth, lte: endOfMonth },
        },
    });

    // Calculate individual scores
    const invoiceTimeliness = calculateInvoiceTimeliness(invoices);
    const gstCompliance = calculateGSTCompliance(invoices, expenses);
    const filingPunctuality = calculateFilingPunctuality(month, year); // Mocked
    const invoiceAccuracy = calculateInvoiceAccuracy(invoices, expenses);

    // Calculate overall score
    const overallScore = Math.round(
        invoiceTimeliness * 0.25 +
        gstCompliance * 0.35 +
        filingPunctuality * 0.20 +
        invoiceAccuracy * 0.20
    );

    // Generate issues and recommendations
    const issues = generateComplianceIssues(
        invoiceTimeliness,
        gstCompliance,
        filingPunctuality,
        invoiceAccuracy
    );

    const recommendations = generateComplianceRecommendations(issues);

    // Save compliance record
    await prisma.complianceRecord.create({
        data: {
            userId,
            month,
            year,
            invoiceTimeliness,
            gstCompliance,
            filingPunctuality,
            invoiceAccuracy,
            overallScore,
        },
    });

    return {
        month,
        year,
        invoiceTimeliness,
        gstCompliance,
        filingPunctuality,
        invoiceAccuracy,
        overallScore,
        issues,
        recommendations,
    };
}

/**
 * Get compliance history
 */
export async function getComplianceHistory(userId: string, months: number = 6) {
    const records = await prisma.complianceRecord.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: months,
    });

    return records;
}

function calculateInvoiceTimeliness(invoices: any[]): number {
    if (invoices.length === 0) return 100;

    let timelyCount = 0;

    invoices.forEach(invoice => {
        const invoiceDate = new Date(invoice.invoiceDate);
        const createdDate = new Date(invoice.createdAt);
        const daysDiff = Math.floor(
            (createdDate.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Invoice should be created within 3 days of invoice date
        if (Math.abs(daysDiff) <= 3) {
            timelyCount++;
        }
    });

    return Math.round((timelyCount / invoices.length) * 100);
}

function calculateGSTCompliance(invoices: any[], expenses: any[]): number {
    let score = 100;
    const issues = [];

    // Check if all invoices have GST details
    const invoicesWithoutGST = invoices.filter(
        inv => inv.cgst === 0 && inv.sgst === 0 && inv.igst === 0
    );

    if (invoicesWithoutGST.length > 0) {
        score -= (invoicesWithoutGST.length / invoices.length) * 20;
        issues.push('Some invoices missing GST details');
    }

    // Check if GST-applicable expenses are marked correctly
    const expensesWithGST = expenses.filter(exp => exp.gstApplicable);
    const expensesWithoutGSTAmount = expensesWithGST.filter(exp => exp.gstAmount === 0);

    if (expensesWithoutGSTAmount.length > 0) {
        score -= (expensesWithoutGSTAmount.length / expenses.length) * 15;
        issues.push('GST-applicable expenses missing GST amount');
    }

    // Check for reasonable GST rates
    const invalidGSTInvoices = invoices.filter(inv => {
        const totalGST = inv.cgst + inv.sgst + inv.igst;
        const gstRate = (totalGST / inv.subtotal) * 100;
        return gstRate > 30 || (gstRate > 0 && gstRate < 5);
    });

    if (invalidGSTInvoices.length > 0) {
        score -= 10;
        issues.push('Some invoices have unusual GST rates');
    }

    return Math.max(0, Math.round(score));
}

function calculateFilingPunctuality(month: string, year: number): number {
    // Mock: In production, this would check actual GST filing dates
    // For now, return a score based on current date
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // If it's past the 20th of next month, filing should be done
    if (currentYear > year || (currentYear === year && currentMonth > now.getMonth())) {
        // Mock: assume 80% punctuality
        return 80;
    }

    // Current month, not yet due
    return 100;
}

function calculateInvoiceAccuracy(invoices: any[], expenses: any[]): number {
    let score = 100;

    // Check for calculation errors in invoices
    invoices.forEach(invoice => {
        const calculatedTotal = invoice.subtotal + invoice.cgst + invoice.sgst + invoice.igst;
        const diff = Math.abs(calculatedTotal - invoice.total);

        if (diff > 1) {
            // Allow 1 rupee difference for rounding
            score -= 2;
        }
    });

    // Check for missing descriptions
    const invoicesWithoutDesc = invoices.filter(
        inv => !inv.lineItems || inv.lineItems.length === 0
    );

    if (invoicesWithoutDesc.length > 0) {
        score -= (invoicesWithoutDesc.length / invoices.length) * 10;
    }

    return Math.max(0, Math.round(score));
}

function generateComplianceIssues(
    invoiceTimeliness: number,
    gstCompliance: number,
    filingPunctuality: number,
    invoiceAccuracy: number
): string[] {
    const issues: string[] = [];

    if (invoiceTimeliness < 70) {
        issues.push('Invoices not being issued on time');
    }

    if (gstCompliance < 70) {
        issues.push('GST compliance issues detected');
    }

    if (filingPunctuality < 70) {
        issues.push('GST filing delays detected');
    }

    if (invoiceAccuracy < 70) {
        issues.push('Invoice calculation errors found');
    }

    if (issues.length === 0) {
        issues.push('No major compliance issues detected');
    }

    return issues;
}

function generateComplianceRecommendations(issues: string[]): string[] {
    const recommendations: string[] = [];

    if (issues.some(i => i.includes('time'))) {
        recommendations.push('Set up automated invoice generation reminders');
    }

    if (issues.some(i => i.includes('GST'))) {
        recommendations.push('Review and update GST rates on all transactions');
        recommendations.push('Ensure all GST-applicable expenses are marked correctly');
    }

    if (issues.some(i => i.includes('filing'))) {
        recommendations.push('Set up GST filing calendar reminders');
    }

    if (issues.some(i => i.includes('calculation'))) {
        recommendations.push('Use automated invoice calculation tools');
    }

    if (recommendations.length === 0) {
        recommendations.push('Maintain current compliance standards');
        recommendations.push('Continue monitoring monthly compliance metrics');
    }

    return recommendations;
}
