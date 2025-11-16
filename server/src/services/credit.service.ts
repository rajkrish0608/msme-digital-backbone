import { PrismaClient } from '@prisma/client';
import { getMonthlyData } from './analytics.service.js';
import { calculateGrowthRate } from './prediction.service.js';

const prisma = new PrismaClient();

export interface CreditInput {
    monthlyRevenue: number[];
    monthlyExpenses: number[];
    revenueVariance: number;
    avgCashflow: number;
    overdueInvoices: number;
}

export interface CreditScoreResult {
    score: number;
    label: 'Low' | 'Medium' | 'High';
    factors: {
        cashflowStability: number;
        revenueGrowth: number;
        expenseManagement: number;
    };
    recommendations: string[];
}

/**
 * Calculate average of an array
 */
function average(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

/**
 * Calculate variance
 */
function calculateVariance(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    const avg = average(numbers);
    const squaredDiffs = numbers.map(num => Math.pow(num - avg, 2));
    return average(squaredDiffs);
}

/**
 * Calculate coefficient of variation (normalized variance)
 */
function calculateCoefficientOfVariation(numbers: number[]): number {
    const avg = average(numbers);
    if (avg === 0) return 1;
    const variance = calculateVariance(numbers);
    return Math.sqrt(variance) / avg;
}

/**
 * Calculate credit score based on business financial data
 * Score ranges from 0-100
 */
export function calculateCreditScore(input: CreditInput): CreditScoreResult {
    let score = 50; // Base score

    // Factor 1: Cashflow Stability (30 points)
    const avgCashflow = input.avgCashflow;
    let cashflowScore = 50;

    if (avgCashflow > 100000) {
        score += 30;
        cashflowScore = 90;
    } else if (avgCashflow > 50000) {
        score += 25;
        cashflowScore = 80;
    } else if (avgCashflow > 20000) {
        score += 20;
        cashflowScore = 70;
    } else if (avgCashflow > 0) {
        score += 10;
        cashflowScore = 60;
    } else {
        cashflowScore = 30;
    }

    // Factor 2: Revenue Growth (30 points)
    const revenueGrowth = calculateGrowthRate(input.monthlyRevenue);
    let revenueGrowthScore = 50;

    if (revenueGrowth > 0.2) {
        score += 30;
        revenueGrowthScore = 90;
    } else if (revenueGrowth > 0.1) {
        score += 25;
        revenueGrowthScore = 80;
    } else if (revenueGrowth > 0) {
        score += 15;
        revenueGrowthScore = 70;
    } else if (revenueGrowth > -0.1) {
        score += 5;
        revenueGrowthScore = 55;
    } else {
        revenueGrowthScore = 40;
    }

    // Factor 3: Expense Management (20 points)
    const avgRevenue = average(input.monthlyRevenue);
    const avgExpenses = average(input.monthlyExpenses);
    const expenseRatio = avgRevenue > 0 ? avgExpenses / avgRevenue : 1;
    let expenseManagementScore = 50;

    if (expenseRatio < 0.5) {
        score += 20;
        expenseManagementScore = 90;
    } else if (expenseRatio < 0.6) {
        score += 18;
        expenseManagementScore = 85;
    } else if (expenseRatio < 0.7) {
        score += 15;
        expenseManagementScore = 75;
    } else if (expenseRatio < 0.8) {
        score += 10;
        expenseManagementScore = 65;
    } else if (expenseRatio < 0.9) {
        score += 5;
        expenseManagementScore = 55;
    } else {
        expenseManagementScore = 40;
    }

    // Factor 4: Revenue Consistency (20 points)
    const revenueCV = calculateCoefficientOfVariation(input.monthlyRevenue);

    if (revenueCV < 0.2) {
        score += 20;
    } else if (revenueCV < 0.3) {
        score += 15;
    } else if (revenueCV < 0.4) {
        score += 10;
    } else if (revenueCV < 0.5) {
        score += 5;
    }

    // Penalty for overdue invoices (up to -10 points)
    const overduePenalty = Math.min(input.overdueInvoices * 5, 10);
    score -= overduePenalty;

    // Clamp score between 0 and 100
    score = Math.max(0, Math.min(100, Math.round(score)));

    // Determine label
    let label: 'Low' | 'Medium' | 'High';
    if (score >= 70) {
        label = 'High';
    } else if (score >= 40) {
        label = 'Medium';
    } else {
        label = 'Low';
    }

    // Generate recommendations
    const recommendations = generateRecommendations(
        score,
        input,
        revenueGrowth,
        expenseRatio,
        revenueCV
    );

    return {
        score,
        label,
        factors: {
            cashflowStability: Math.round(cashflowScore),
            revenueGrowth: Math.round(revenueGrowthScore),
            expenseManagement: Math.round(expenseManagementScore),
        },
        recommendations,
    };
}

/**
 * Generate recommendations based on credit score and factors
 */
function generateRecommendations(
    score: number,
    input: CreditInput,
    revenueGrowth: number,
    expenseRatio: number,
    revenueCV: number
): string[] {
    const recommendations: string[] = [];

    if (score >= 70) {
        recommendations.push('Your business shows strong financial health. Keep maintaining consistent cashflow.');
    } else if (score >= 40) {
        recommendations.push('Your business has moderate financial health. Focus on improving key metrics.');
    } else {
        recommendations.push('Your business needs attention to improve financial health.');
    }

    // Revenue-specific recommendations
    if (revenueGrowth < 0) {
        recommendations.push('Focus on increasing revenue through new customers or upselling existing ones.');
    } else if (revenueGrowth < 0.1) {
        recommendations.push('Consider strategies to accelerate revenue growth.');
    }

    // Expense-specific recommendations
    if (expenseRatio > 0.8) {
        recommendations.push('Your expenses are high relative to revenue. Look for cost optimization opportunities.');
    } else if (expenseRatio > 0.7) {
        recommendations.push('Monitor expenses closely to maintain healthy profit margins.');
    }

    // Consistency recommendations
    if (revenueCV > 0.4) {
        recommendations.push('Work on stabilizing revenue streams to reduce month-to-month fluctuations.');
    }

    // Cashflow recommendations
    if (input.avgCashflow < 20000) {
        recommendations.push('Improve cashflow by reducing payment cycles and managing inventory efficiently.');
    }

    // Overdue invoices
    if (input.overdueInvoices > 0) {
        recommendations.push(`You have ${input.overdueInvoices} overdue invoice(s). Follow up with customers for timely payments.`);
    }

    return recommendations;
}

/**
 * Get credit score for a user
 */
export async function getCreditScore(userId: string): Promise<CreditScoreResult> {
    // Get 6 months of historical data
    const monthlyData = await getMonthlyData(userId, 6);

    if (monthlyData.length < 3) {
        return {
            score: 0,
            label: 'Low',
            factors: {
                cashflowStability: 0,
                revenueGrowth: 0,
                expenseManagement: 0,
            },
            recommendations: [
                'Insufficient data to calculate credit score. Continue using the system to build your financial history.',
            ],
        };
    }

    const monthlyRevenue = monthlyData.map(d => d.revenue);
    const monthlyExpenses = monthlyData.map(d => d.expenses);
    const monthlyCashflow = monthlyData.map(d => d.revenue - d.expenses);

    const avgCashflow = average(monthlyCashflow);
    const revenueVariance = calculateVariance(monthlyRevenue);

    // Count overdue invoices (invoices older than 30 days that are not paid)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const overdueInvoices = await prisma.invoice.count({
        where: {
            userId,
            invoiceDate: {
                lt: thirtyDaysAgo,
            },
            status: {
                in: ['DRAFT', 'ISSUED'],
            },
        },
    });

    const creditInput: CreditInput = {
        monthlyRevenue,
        monthlyExpenses,
        revenueVariance,
        avgCashflow,
        overdueInvoices,
    };

    return calculateCreditScore(creditInput);
}
