import { PrismaClient } from '@prisma/client';
import { getMonthlyData } from './analytics.service.js';

const prisma = new PrismaClient();

export interface WorkingCapitalPrediction {
    currentWorkingCapital: number;
    predictedWorkingCapital: {
        nextMonth: number;
        next3Months: number;
        next6Months: number;
    };
    factors: {
        seasonalPattern: string;
        paymentDelayImpact: number;
        expenseSpikeRisk: number;
    };
    recommendations: string[];
    confidence: 'low' | 'medium' | 'high';
}

/**
 * Predict working capital with advanced factors
 */
export async function predictWorkingCapital(userId: string): Promise<WorkingCapitalPrediction> {
    // Get historical data
    const monthlyData = await getMonthlyData(userId, 12);

    if (monthlyData.length < 3) {
        return {
            currentWorkingCapital: 0,
            predictedWorkingCapital: {
                nextMonth: 0,
                next3Months: 0,
                next6Months: 0,
            },
            factors: {
                seasonalPattern: 'Insufficient data',
                paymentDelayImpact: 0,
                expenseSpikeRisk: 0,
            },
            recommendations: ['Collect more transaction data for accurate predictions'],
            confidence: 'low',
        };
    }

    // Calculate current working capital
    const currentMonth = monthlyData[monthlyData.length - 1];
    const currentWorkingCapital = currentMonth.revenue - currentMonth.expenses;

    // Analyze seasonal patterns
    const seasonalPattern = analyzeSeasonalPattern(monthlyData);

    // Calculate payment delay impact
    const paymentDelayImpact = await calculatePaymentDelayImpact(userId);

    // Calculate expense spike risk
    const expenseSpikeRisk = calculateExpenseSpikeRisk(monthlyData);

    // Predict future working capital
    const predictions = predictFutureWorkingCapital(
        monthlyData,
        seasonalPattern,
        paymentDelayImpact,
        expenseSpikeRisk
    );

    // Generate recommendations
    const recommendations = generateWorkingCapitalRecommendations(
        currentWorkingCapital,
        predictions,
        paymentDelayImpact,
        expenseSpikeRisk
    );

    // Determine confidence
    const confidence = monthlyData.length >= 6 ? 'high' : monthlyData.length >= 4 ? 'medium' : 'low';

    return {
        currentWorkingCapital,
        predictedWorkingCapital: predictions,
        factors: {
            seasonalPattern: seasonalPattern.description,
            paymentDelayImpact,
            expenseSpikeRisk,
        },
        recommendations,
        confidence,
    };
}

function analyzeSeasonalPattern(monthlyData: any[]): { description: string; factor: number } {
    if (monthlyData.length < 6) {
        return { description: 'No clear pattern', factor: 1.0 };
    }

    const revenues = monthlyData.map(d => d.revenue);
    const avgRevenue = revenues.reduce((a, b) => a + b, 0) / revenues.length;

    // Check for growth trend
    const firstHalf = revenues.slice(0, Math.floor(revenues.length / 2));
    const secondHalf = revenues.slice(Math.floor(revenues.length / 2));

    const avgFirstHalf = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const avgSecondHalf = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

    const growthRate = ((avgSecondHalf - avgFirstHalf) / avgFirstHalf) * 100;

    if (growthRate > 10) {
        return { description: 'Growing trend', factor: 1.1 };
    } else if (growthRate < -10) {
        return { description: 'Declining trend', factor: 0.9 };
    } else {
        return { description: 'Stable pattern', factor: 1.0 };
    }
}

async function calculatePaymentDelayImpact(userId: string): Promise<number> {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: { gte: threeMonthsAgo },
            status: { in: ['ISSUED', 'PAID'] },
        },
    });

    if (invoices.length === 0) return 0;

    let totalDelay = 0;
    let delayedInvoices = 0;

    invoices.forEach(invoice => {
        if (invoice.dueDate && invoice.paidDate) {
            const dueDate = new Date(invoice.dueDate);
            const paidDate = new Date(invoice.paidDate);
            const delayDays = Math.floor((paidDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

            if (delayDays > 0) {
                totalDelay += delayDays;
                delayedInvoices++;
            }
        }
    });

    // Return average delay in days
    return delayedInvoices > 0 ? totalDelay / delayedInvoices : 0;
}

function calculateExpenseSpikeRisk(monthlyData: any[]): number {
    if (monthlyData.length < 3) return 0;

    const expenses = monthlyData.map(d => d.expenses);
    const avgExpense = expenses.reduce((a, b) => a + b, 0) / expenses.length;

    // Calculate coefficient of variation
    const variance = expenses.reduce((sum, exp) => sum + Math.pow(exp - avgExpense, 2), 0) / expenses.length;
    const stdDev = Math.sqrt(variance);
    const cv = avgExpense > 0 ? stdDev / avgExpense : 0;

    // Higher CV = higher risk (0-100 scale)
    return Math.min(100, cv * 100);
}

function predictFutureWorkingCapital(
    monthlyData: any[],
    seasonalPattern: { factor: number },
    paymentDelayImpact: number,
    expenseSpikeRisk: number
): { nextMonth: number; next3Months: number; next6Months: number } {
    const recentMonths = monthlyData.slice(-3);
    const avgRevenue = recentMonths.reduce((sum, d) => sum + d.revenue, 0) / 3;
    const avgExpenses = recentMonths.reduce((sum, d) => sum + d.expenses, 0) / 3;
    const avgWorkingCapital = avgRevenue - avgExpenses;

    // Apply seasonal factor
    let baseWorkingCapital = avgWorkingCapital * seasonalPattern.factor;

    // Adjust for payment delays (reduces working capital)
    const delayAdjustment = (paymentDelayImpact / 30) * avgRevenue * 0.1; // 10% impact per month delay
    baseWorkingCapital -= delayAdjustment;

    // Adjust for expense spike risk
    const spikeAdjustment = (expenseSpikeRisk / 100) * avgExpenses * 0.2; // 20% potential spike
    baseWorkingCapital -= spikeAdjustment;

    return {
        nextMonth: Math.round(baseWorkingCapital),
        next3Months: Math.round(baseWorkingCapital * 3 * 0.95), // Slight degradation
        next6Months: Math.round(baseWorkingCapital * 6 * 0.90), // More degradation
    };
}

function generateWorkingCapitalRecommendations(
    current: number,
    predictions: any,
    paymentDelay: number,
    expenseRisk: number
): string[] {
    const recommendations: string[] = [];

    if (current < 0) {
        recommendations.push('Immediate action needed: Negative working capital detected');
        recommendations.push('Consider short-term financing options');
    }

    if (predictions.nextMonth < current * 0.8) {
        recommendations.push('Working capital expected to decline significantly');
        recommendations.push('Review and reduce unnecessary expenses');
    }

    if (paymentDelay > 15) {
        recommendations.push(`Average payment delay is ${Math.round(paymentDelay)} days`);
        recommendations.push('Implement stricter payment terms and follow-ups');
        recommendations.push('Consider offering early payment discounts');
    }

    if (expenseRisk > 50) {
        recommendations.push('High expense volatility detected');
        recommendations.push('Create expense budgets and monitor closely');
        recommendations.push('Negotiate fixed-rate contracts with vendors');
    }

    if (predictions.nextMonth > current * 1.2) {
        recommendations.push('Working capital expected to improve');
        recommendations.push('Good time to invest in growth initiatives');
    }

    if (recommendations.length === 0) {
        recommendations.push('Working capital is stable');
        recommendations.push('Continue monitoring monthly trends');
    }

    return recommendations;
}

export interface WorkingCapitalMetrics {
    currentRatio: number;
    quickRatio: number;
    workingCapital: number;
    cashConversionCycle: number;
}

/**
 * Calculate working capital metrics
 */
export async function getWorkingCapitalMetrics(userId: string): Promise<WorkingCapitalMetrics> {
    // Get recent financial data
    const monthlyData = await getMonthlyData(userId, 3);

    if (monthlyData.length === 0) {
        return {
            currentRatio: 0,
            quickRatio: 0,
            workingCapital: 0,
            cashConversionCycle: 0,
        };
    }

    // Calculate averages from recent months
    const avgRevenue = monthlyData.reduce((sum, d) => sum + d.revenue, 0) / monthlyData.length;
    const avgExpenses = monthlyData.reduce((sum, d) => sum + d.expenses, 0) / monthlyData.length;

    // Get current assets and liabilities (simplified)
    const currentAssets = avgRevenue * 1.5; // Assume 1.5x monthly revenue as current assets
    const currentLiabilities = avgExpenses * 1.2; // Assume 1.2x monthly expenses as current liabilities
    const inventory = avgRevenue * 0.3; // Assume 30% of revenue is inventory

    // Calculate metrics
    const currentRatio = currentLiabilities > 0 ? currentAssets / currentLiabilities : 0;
    const quickRatio = currentLiabilities > 0 ? (currentAssets - inventory) / currentLiabilities : 0;
    const workingCapital = currentAssets - currentLiabilities;

    // Calculate cash conversion cycle (simplified)
    const daysInventoryOutstanding = 30; // Simplified assumption
    const daysReceivablesOutstanding = await calculateAverageDaysReceivable(userId);
    const daysPayablesOutstanding = 15; // Simplified assumption
    const cashConversionCycle = daysInventoryOutstanding + daysReceivablesOutstanding - daysPayablesOutstanding;

    return {
        currentRatio: Math.round(currentRatio * 100) / 100,
        quickRatio: Math.round(quickRatio * 100) / 100,
        workingCapital: Math.round(workingCapital),
        cashConversionCycle: Math.round(cashConversionCycle),
    };
}

async function calculateAverageDaysReceivable(userId: string): Promise<number> {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const paidInvoices = await prisma.invoice.findMany({
        where: {
            userId,
            status: 'PAID',
            invoiceDate: { gte: threeMonthsAgo },
            paidDate: { not: null },
        },
    });

    if (paidInvoices.length === 0) return 30; // Default to 30 days

    let totalDays = 0;
    paidInvoices.forEach(invoice => {
        if (invoice.invoiceDate && invoice.paidDate) {
            const invoiceDate = new Date(invoice.invoiceDate);
            const paidDate = new Date(invoice.paidDate);
            const days = Math.floor((paidDate.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24));
            totalDays += days;
        }
    });

    return Math.round(totalDays / paidInvoices.length);
}
