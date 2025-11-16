import { PrismaClient } from '@prisma/client';
import { getMonthlyData } from './analytics.service.js';

const prisma = new PrismaClient();

export interface UnderwritingInput {
    userId: string;
}

export interface UnderwritingResult {
    creditScore: number;
    creditLimit: number;
    interestRate: number;
    factors: {
        cashflowScore: number;
        paymentDelayScore: number;
        revenueStabilityScore: number;
        expenseVolatilityScore: number;
        sectorRiskScore: number;
    };
    recommendation: string;
    approved: boolean;
}

/**
 * Advanced underwriting engine for credit assessment
 */
export async function performUnderwriting(input: UnderwritingInput): Promise<UnderwritingResult> {
    const { userId } = input;

    // Get historical data
    const monthlyData = await getMonthlyData(userId, 12);

    if (monthlyData.length < 3) {
        return {
            creditScore: 0,
            creditLimit: 0,
            interestRate: 24,
            factors: {
                cashflowScore: 0,
                paymentDelayScore: 0,
                revenueStabilityScore: 0,
                expenseVolatilityScore: 0,
                sectorRiskScore: 50,
            },
            recommendation: 'Insufficient transaction history. Need at least 3 months of data.',
            approved: false,
        };
    }

    // Calculate cashflow score (0-100)
    const revenues = monthlyData.map(d => d.revenue);
    const expenses = monthlyData.map(d => d.expenses);
    const cashflows = monthlyData.map(d => d.revenue - d.expenses);

    const avgCashflow = average(cashflows);
    const cashflowScore = calculateCashflowScore(avgCashflow);

    // Calculate payment delay score
    const paymentDelayScore = await calculatePaymentDelayScore(userId);

    // Calculate revenue stability score
    const revenueStabilityScore = calculateStabilityScore(revenues);

    // Calculate expense volatility score
    const expenseVolatilityScore = calculateVolatilityScore(expenses);

    // Sector risk score (mocked - would integrate with external data)
    const sectorRiskScore = 70; // Mock: 70 = moderate risk

    // Calculate overall credit score
    const creditScore = Math.round(
        cashflowScore * 0.30 +
        paymentDelayScore * 0.25 +
        revenueStabilityScore * 0.20 +
        expenseVolatilityScore * 0.15 +
        sectorRiskScore * 0.10
    );

    // Determine credit limit based on average monthly revenue
    const avgRevenue = average(revenues);
    const creditLimit = Math.round(avgRevenue * 0.5); // 50% of avg monthly revenue

    // Determine interest rate based on credit score
    const interestRate = calculateInterestRate(creditScore);

    // Approval decision
    const approved = creditScore >= 50 && avgCashflow > 0;

    const recommendation = generateUnderwritingRecommendation(
        creditScore,
        approved,
        cashflowScore,
        paymentDelayScore
    );

    return {
        creditScore,
        creditLimit,
        interestRate,
        factors: {
            cashflowScore,
            paymentDelayScore,
            revenueStabilityScore,
            expenseVolatilityScore,
            sectorRiskScore,
        },
        recommendation,
        approved,
    };
}

function average(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

function calculateCashflowScore(avgCashflow: number): number {
    if (avgCashflow > 100000) return 100;
    if (avgCashflow > 50000) return 85;
    if (avgCashflow > 20000) return 70;
    if (avgCashflow > 10000) return 55;
    if (avgCashflow > 0) return 40;
    return 20;
}

async function calculatePaymentDelayScore(userId: string): number {
    // Get invoices from last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: { gte: sixMonthsAgo },
            status: { in: ['ISSUED', 'PAID'] },
        },
    });

    if (invoices.length === 0) return 50;

    let delayedCount = 0;
    let totalDelay = 0;

    invoices.forEach(invoice => {
        if (invoice.dueDate && invoice.paidDate) {
            const dueDate = new Date(invoice.dueDate);
            const paidDate = new Date(invoice.paidDate);
            const delayDays = Math.floor((paidDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

            if (delayDays > 0) {
                delayedCount++;
                totalDelay += delayDays;
            }
        }
    });

    const delayRate = delayedCount / invoices.length;
    const avgDelay = delayedCount > 0 ? totalDelay / delayedCount : 0;

    // Score based on delay rate and average delay
    if (delayRate === 0) return 100;
    if (delayRate < 0.1 && avgDelay < 7) return 90;
    if (delayRate < 0.2 && avgDelay < 15) return 75;
    if (delayRate < 0.3 && avgDelay < 30) return 60;
    if (delayRate < 0.5) return 45;
    return 30;
}

function calculateStabilityScore(values: number[]): number {
    if (values.length < 3) return 50;

    const avg = average(values);
    if (avg === 0) return 0;

    const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / avg; // Coefficient of variation

    // Lower CV = higher stability
    if (cv < 0.15) return 100;
    if (cv < 0.25) return 85;
    if (cv < 0.35) return 70;
    if (cv < 0.50) return 55;
    return 40;
}

function calculateVolatilityScore(expenses: number[]): number {
    // Lower volatility = higher score
    const stabilityScore = calculateStabilityScore(expenses);
    return stabilityScore;
}

function calculateInterestRate(creditScore: number): number {
    if (creditScore >= 80) return 12;
    if (creditScore >= 70) return 14;
    if (creditScore >= 60) return 16;
    if (creditScore >= 50) return 18;
    if (creditScore >= 40) return 20;
    return 24;
}

function generateUnderwritingRecommendation(
    creditScore: number,
    approved: boolean,
    cashflowScore: number,
    paymentDelayScore: number
): string {
    if (!approved) {
        if (creditScore < 50) {
            return 'Credit application not approved. Improve cashflow consistency and payment history.';
        }
        return 'Credit application not approved. Negative cashflow detected.';
    }

    if (creditScore >= 80) {
        return 'Excellent credit profile. Approved for maximum credit limit at best rates.';
    }

    if (creditScore >= 70) {
        return 'Strong credit profile. Approved with favorable terms.';
    }

    if (creditScore >= 60) {
        return 'Good credit profile. Approved with standard terms.';
    }

    const suggestions = [];
    if (cashflowScore < 60) {
        suggestions.push('improve cashflow management');
    }
    if (paymentDelayScore < 60) {
        suggestions.push('reduce payment delays');
    }

    return `Approved with moderate terms. To improve: ${suggestions.join(', ')}.`;
}
