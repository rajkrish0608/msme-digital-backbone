import { PrismaClient } from '@prisma/client';
import { getMonthlyData, getPreviousMonthMetrics } from './analytics.service.js';

const prisma = new PrismaClient();

export interface AIInsight {
    type: 'alert' | 'warning' | 'opportunity' | 'recommendation';
    category: string;
    title: string;
    message: string;
    impact: 'high' | 'medium' | 'low';
    actionable: boolean;
    suggestedActions?: string[];
}

/**
 * Generate AI-powered business insights
 */
export async function generateAIInsights(userId: string): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    // Get data for analysis
    const monthlyData = await getMonthlyData(userId, 6);
    const previousMonth = await getPreviousMonthMetrics(userId);

    // Analyze cost leaks
    const costLeakInsights = await analyzeCostLeaks(userId, monthlyData);
    insights.push(...costLeakInsights);

    // Analyze revenue drops
    const revenueInsights = await analyzeRevenueTrends(monthlyData);
    insights.push(...revenueInsights);

    // Analyze inventory/expense patterns
    const expenseInsights = await analyzeExpensePatterns(userId);
    insights.push(...expenseInsights);

    // Analyze GST compliance
    const gstInsights = await analyzeGSTCompliance(userId);
    insights.push(...gstInsights);

    // Analyze payment delays
    const paymentInsights = await analyzePaymentDelays(userId);
    insights.push(...paymentInsights);

    // Analyze growth opportunities
    const opportunityInsights = await analyzeGrowthOpportunities(monthlyData);
    insights.push(...opportunityInsights);

    return insights;
}

async function analyzeCostLeaks(userId: string, monthlyData: any[]): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    if (monthlyData.length < 2) return insights;

    // Get last 2 months expenses by category
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: { gte: twoMonthsAgo },
        },
    });

    // Group by category
    const categoryTotals: Record<string, { current: number; previous: number }> = {};

    expenses.forEach(expense => {
        const expenseMonth = new Date(expense.expenseDate).getMonth();
        const currentMonth = new Date().getMonth();

        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = { current: 0, previous: 0 };
        }

        if (expenseMonth === currentMonth) {
            categoryTotals[expense.category].current += expense.amount;
        } else {
            categoryTotals[expense.category].previous += expense.amount;
        }
    });

    // Detect unusual increases
    Object.entries(categoryTotals).forEach(([category, totals]) => {
        if (totals.previous > 0) {
            const increase = ((totals.current - totals.previous) / totals.previous) * 100;

            if (increase > 30) {
                insights.push({
                    type: 'alert',
                    category: 'Cost Management',
                    title: `${category} expenses increased by ${increase.toFixed(0)}%`,
                    message: `Your ${category.toLowerCase()} expenses have increased significantly from ₹${totals.previous.toLocaleString()} to ₹${totals.current.toLocaleString()}. This may indicate a cost leak.`,
                    impact: 'high',
                    actionable: true,
                    suggestedActions: [
                        `Review recent ${category.toLowerCase()} transactions`,
                        'Identify unnecessary or duplicate expenses',
                        'Negotiate better rates with vendors',
                    ],
                });
            }
        }
    });

    return insights;
}

async function analyzeRevenueTrends(monthlyData: any[]): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    if (monthlyData.length < 3) return insights;

    const recentRevenues = monthlyData.slice(-3).map(d => d.revenue);
    const trend = recentRevenues[2] - recentRevenues[0];
    const avgRevenue = recentRevenues.reduce((a, b) => a + b, 0) / 3;

    // Detect revenue drop
    if (trend < 0 && Math.abs(trend) > avgRevenue * 0.15) {
        insights.push({
            type: 'warning',
            category: 'Revenue',
            title: 'Revenue declining trend detected',
            message: `Your revenue has dropped by ₹${Math.abs(trend).toLocaleString()} over the last 3 months. This requires immediate attention.`,
            impact: 'high',
            actionable: true,
            suggestedActions: [
                'Review customer retention rates',
                'Analyze lost deals and reasons',
                'Consider promotional campaigns',
                'Reach out to inactive customers',
            ],
        });
    }

    // Detect stagnant revenue
    const variance = Math.max(...recentRevenues) - Math.min(...recentRevenues);
    if (variance < avgRevenue * 0.05 && avgRevenue > 0) {
        insights.push({
            type: 'opportunity',
            category: 'Growth',
            title: 'Revenue growth opportunity',
            message: 'Your revenue has been stable. This is a good time to explore growth strategies.',
            impact: 'medium',
            actionable: true,
            suggestedActions: [
                'Explore new customer segments',
                'Introduce new products or services',
                'Increase marketing efforts',
            ],
        });
    }

    return insights;
}

async function analyzeExpensePatterns(userId: string): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: { gte: lastMonth },
        },
    });

    // Check for duplicate expenses
    const expenseMap = new Map<string, number>();
    expenses.forEach(expense => {
        const key = `${expense.vendorName}-${expense.amount}-${new Date(expense.expenseDate).toDateString()}`;
        expenseMap.set(key, (expenseMap.get(key) || 0) + 1);
    });

    const duplicates = Array.from(expenseMap.entries()).filter(([_, count]) => count > 1);

    if (duplicates.length > 0) {
        insights.push({
            type: 'alert',
            category: 'Expense Management',
            title: 'Potential duplicate expenses detected',
            message: `Found ${duplicates.length} potential duplicate expense entries. Review to avoid overpayment.`,
            impact: 'medium',
            actionable: true,
            suggestedActions: [
                'Review expense entries for duplicates',
                'Implement expense approval workflow',
            ],
        });
    }

    return insights;
}

async function analyzeGSTCompliance(userId: string): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    const currentMonth = new Date();
    const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);

    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: { gte: startOfMonth },
        },
    });

    // Check for missing GST on invoices
    const invoicesWithoutGST = invoices.filter(
        inv => inv.cgst === 0 && inv.sgst === 0 && inv.igst === 0 && inv.subtotal > 0
    );

    if (invoicesWithoutGST.length > 0) {
        insights.push({
            type: 'warning',
            category: 'GST Compliance',
            title: 'Invoices missing GST details',
            message: `${invoicesWithoutGST.length} invoice(s) this month don't have GST applied. This may cause compliance issues.`,
            impact: 'high',
            actionable: true,
            suggestedActions: [
                'Review and update invoices with correct GST rates',
                'Ensure all taxable supplies have GST applied',
            ],
        });
    }

    return insights;
}

async function analyzePaymentDelays(userId: string): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const overdueInvoices = await prisma.invoice.findMany({
        where: {
            userId,
            dueDate: { lt: new Date() },
            paymentStatus: { in: ['UNPAID', 'PARTIALLY_PAID'] },
        },
    });

    if (overdueInvoices.length > 0) {
        const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + (inv.total - inv.paidAmount), 0);

        insights.push({
            type: 'alert',
            category: 'Collections',
            title: `${overdueInvoices.length} overdue invoices`,
            message: `You have ₹${totalOverdue.toLocaleString()} in overdue payments. This impacts your cashflow.`,
            impact: 'high',
            actionable: true,
            suggestedActions: [
                'Send payment reminders to customers',
                'Offer early payment discounts',
                'Consider invoice factoring for immediate cash',
            ],
        });
    }

    return insights;
}

async function analyzeGrowthOpportunities(monthlyData: any[]): Promise<AIInsight[]> {
    const insights: AIInsight[] = [];

    if (monthlyData.length < 3) return insights;

    const recentData = monthlyData.slice(-3);
    const avgRevenue = recentData.reduce((sum, d) => sum + d.revenue, 0) / 3;
    const avgExpenses = recentData.reduce((sum, d) => sum + d.expenses, 0) / 3;
    const profitMargin = avgRevenue > 0 ? ((avgRevenue - avgExpenses) / avgRevenue) * 100 : 0;

    if (profitMargin > 25) {
        insights.push({
            type: 'opportunity',
            category: 'Growth',
            title: 'Strong profit margins detected',
            message: `Your profit margin is ${profitMargin.toFixed(1)}%. Consider reinvesting in growth initiatives.`,
            impact: 'medium',
            actionable: true,
            suggestedActions: [
                'Invest in marketing and sales',
                'Expand product/service offerings',
                'Hire additional staff',
                'Upgrade infrastructure',
            ],
        });
    }

    return insights;
}
