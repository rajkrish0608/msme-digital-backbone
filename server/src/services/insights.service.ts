import { PrismaClient } from '@prisma/client';
import {
    getCurrentMonthMetrics,
    getPreviousMonthMetrics,
    calculatePercentageChange,
} from './analytics.service.js';

const prisma = new PrismaClient();

export interface Insight {
    type: 'warning' | 'info' | 'success';
    title: string;
    message: string;
}

/**
 * Generate insights based on current financial data
 */
export async function generateInsights(userId: string): Promise<Insight[]> {
    const insights: Insight[] = [];

    // Get current and previous month metrics
    const currentMonth = await getCurrentMonthMetrics(userId);
    const previousMonth = await getPreviousMonthMetrics(userId);

    // Insight 1: Expense increase detection
    if (previousMonth.expenses > 0) {
        const expenseChange = calculatePercentageChange(
            currentMonth.expenses,
            previousMonth.expenses
        );

        if (expenseChange > 10) {
            insights.push({
                type: 'warning',
                title: 'Expenses Increased',
                message: `Your expenses increased by ${expenseChange.toFixed(1)}% compared to last month (₹${currentMonth.expenses.toLocaleString('en-IN')} vs ₹${previousMonth.expenses.toLocaleString('en-IN')}).`,
            });
        } else if (expenseChange < -10) {
            insights.push({
                type: 'success',
                title: 'Expenses Decreased',
                message: `Great job! Your expenses decreased by ${Math.abs(expenseChange).toFixed(1)}% compared to last month.`,
            });
        }
    }

    // Insight 2: Revenue trend
    if (previousMonth.revenue > 0) {
        const revenueChange = calculatePercentageChange(
            currentMonth.revenue,
            previousMonth.revenue
        );

        if (revenueChange > 15) {
            insights.push({
                type: 'success',
                title: 'Revenue Growth',
                message: `Excellent! Your revenue increased by ${revenueChange.toFixed(1)}% this month (₹${currentMonth.revenue.toLocaleString('en-IN')}).`,
            });
        } else if (revenueChange < -15) {
            insights.push({
                type: 'warning',
                title: 'Revenue Declined',
                message: `Your revenue decreased by ${Math.abs(revenueChange).toFixed(1)}% compared to last month. Consider reviewing your sales strategy.`,
            });
        }
    }

    // Insight 3: Input GST credit
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: {
                gte: startOfMonth,
                lte: endOfMonth,
            },
            gstApplicable: true,
        },
    });

    const totalGstCredit = expenses.reduce(
        (sum, expense) => sum + Number(expense.gstAmount),
        0
    );

    if (totalGstCredit > 0) {
        insights.push({
            type: 'info',
            title: 'Input GST Credit',
            message: `Your approximate input GST credit this month is ₹${totalGstCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}.`,
        });
    }

    // Insight 4: Cashflow status
    if (currentMonth.netCashflow > 0) {
        insights.push({
            type: 'success',
            title: 'Positive Cashflow',
            message: `Your business has a positive cashflow of ₹${currentMonth.netCashflow.toLocaleString('en-IN')} this month.`,
        });
    } else if (currentMonth.netCashflow < 0) {
        insights.push({
            type: 'warning',
            title: 'Negative Cashflow',
            message: `Your expenses exceed revenue by ₹${Math.abs(currentMonth.netCashflow).toLocaleString('en-IN')} this month. Monitor your spending.`,
        });
    }

    // Insight 5: Profit margin
    if (currentMonth.revenue > 0) {
        const profitMargin = (currentMonth.netCashflow / currentMonth.revenue) * 100;

        if (profitMargin > 30) {
            insights.push({
                type: 'success',
                title: 'Healthy Profit Margin',
                message: `Your profit margin is ${profitMargin.toFixed(1)}%, which indicates strong financial health.`,
            });
        } else if (profitMargin < 10 && profitMargin > 0) {
            insights.push({
                type: 'info',
                title: 'Low Profit Margin',
                message: `Your profit margin is ${profitMargin.toFixed(1)}%. Consider ways to increase revenue or reduce costs.`,
            });
        }
    }

    // If no specific insights, add a positive message
    if (insights.length === 0) {
        insights.push({
            type: 'info',
            title: 'Stable Operations',
            message: 'Your business operations are stable. Keep up the good work!',
        });
    }

    return insights;
}
