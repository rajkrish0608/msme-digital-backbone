import { MonthlyData } from './analytics.service.js';

export interface CashflowPrediction {
    nextMonth: {
        revenue: number;
        expenses: number;
        netCashflow: number;
    };
    confidence: 'low' | 'medium' | 'high';
    disclaimer: string;
}

/**
 * Calculate average of an array of numbers
 */
function average(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

/**
 * Calculate linear trend (slope) from data points
 * Returns the rate of change per period
 */
function calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;

    const n = values.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += values[i];
        sumXY += i * values[i];
        sumX2 += i * i;
    }

    // Calculate slope using least squares method
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);

    return slope;
}

/**
 * Predict next month's cashflow based on historical data
 * Uses simple moving average with trend adjustment
 */
export function predictNextMonth(historicalData: MonthlyData[]): CashflowPrediction {
    // Need at least 3 months of data for reasonable prediction
    if (historicalData.length < 3) {
        return {
            nextMonth: {
                revenue: 0,
                expenses: 0,
                netCashflow: 0,
            },
            confidence: 'low',
            disclaimer: 'Insufficient historical data for accurate prediction. At least 3 months of data required.',
        };
    }

    // Extract revenue and expense arrays
    const revenues = historicalData.map(d => d.revenue);
    const expenses = historicalData.map(d => d.expenses);

    // Use last 3 months for moving average (more recent data weighted)
    const recentMonths = Math.min(3, historicalData.length);
    const recentRevenues = revenues.slice(-recentMonths);
    const recentExpenses = expenses.slice(-recentMonths);

    // Calculate moving averages
    const avgRevenue = average(recentRevenues);
    const avgExpenses = average(recentExpenses);

    // Calculate trends
    const revenueTrend = calculateTrend(revenues);
    const expenseTrend = calculateTrend(expenses);

    // Predict next month values
    // Base prediction on average + trend adjustment
    const predictedRevenue = Math.max(0, avgRevenue + revenueTrend);
    const predictedExpenses = Math.max(0, avgExpenses + expenseTrend);
    const predictedCashflow = predictedRevenue - predictedExpenses;

    // Determine confidence level based on data availability and consistency
    let confidence: 'low' | 'medium' | 'high' = 'medium';

    if (historicalData.length >= 6) {
        // Check variance to determine confidence
        const revenueVariance = calculateVariance(revenues);
        const avgRevenueValue = average(revenues);
        const coefficientOfVariation = avgRevenueValue > 0
            ? Math.sqrt(revenueVariance) / avgRevenueValue
            : 1;

        // Lower variance = higher confidence
        if (coefficientOfVariation < 0.3) {
            confidence = 'high';
        } else if (coefficientOfVariation > 0.6) {
            confidence = 'low';
        }
    } else if (historicalData.length < 4) {
        confidence = 'low';
    }

    return {
        nextMonth: {
            revenue: Math.round(predictedRevenue * 100) / 100,
            expenses: Math.round(predictedExpenses * 100) / 100,
            netCashflow: Math.round(predictedCashflow * 100) / 100,
        },
        confidence,
        disclaimer: 'Prediction based on historical trends and moving averages. Actual results may vary.',
    };
}

/**
 * Calculate variance of an array of numbers
 */
function calculateVariance(numbers: number[]): number {
    if (numbers.length === 0) return 0;

    const avg = average(numbers);
    const squaredDiffs = numbers.map(num => Math.pow(num - avg, 2));

    return average(squaredDiffs);
}

/**
 * Calculate growth rate between first and last values
 */
export function calculateGrowthRate(values: number[]): number {
    if (values.length < 2 || values[0] === 0) return 0;

    const first = values[0];
    const last = values[values.length - 1];

    return (last - first) / first;
}

/**
 * Get prediction accuracy metrics (for future use)
 */
export function calculatePredictionMetrics(
    predicted: number,
    actual: number
): {
    error: number;
    percentageError: number;
    accuracy: number;
} {
    const error = actual - predicted;
    const percentageError = actual !== 0 ? (error / actual) * 100 : 0;
    const accuracy = Math.max(0, 100 - Math.abs(percentageError));

    return {
        error,
        percentageError,
        accuracy,
    };
}
