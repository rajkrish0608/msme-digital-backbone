import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface MonthlyData {
    month: string;
    revenue: number;
    expenses: number;
}

export interface CurrentMonthMetrics {
    revenue: number;
    expenses: number;
    netCashflow: number;
}

/**
 * Get current month metrics (revenue, expenses, net cashflow)
 */
export async function getCurrentMonthMetrics(
    userId: string
): Promise<CurrentMonthMetrics> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    // Get invoices for current month
    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: {
                gte: startOfMonth,
                lte: endOfMonth,
            },
        },
    });

    const revenue = invoices.reduce((sum, invoice) => sum + Number(invoice.total), 0);

    // Get expenses for current month
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: {
                gte: startOfMonth,
                lte: endOfMonth,
            },
        },
    });

    const totalExpenses = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    return {
        revenue,
        expenses: totalExpenses,
        netCashflow: revenue - totalExpenses,
    };
}

/**
 * Get monthly data for the last N months
 */
export async function getMonthlyData(
    userId: string,
    months: number = 6
): Promise<MonthlyData[]> {
    const now = new Date();
    const monthlyData: MonthlyData[] = [];

    for (let i = months - 1; i >= 0; i--) {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const startOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
        const endOfMonth = new Date(
            monthDate.getFullYear(),
            monthDate.getMonth() + 1,
            0,
            23,
            59,
            59
        );

        // Get invoices for this month
        const invoices = await prisma.invoice.findMany({
            where: {
                userId,
                invoiceDate: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        const revenue = invoices.reduce(
            (sum, invoice) => sum + Number(invoice.total),
            0
        );

        // Get expenses for this month
        const expenses = await prisma.expense.findMany({
            where: {
                userId,
                expenseDate: {
                    gte: startOfMonth,
                    lte: endOfMonth,
                },
            },
        });

        const totalExpenses = expenses.reduce(
            (sum, expense) => sum + Number(expense.amount),
            0
        );

        monthlyData.push({
            month: monthDate.toLocaleDateString('en-US', {
                month: 'short',
                year: 'numeric',
            }),
            revenue,
            expenses: totalExpenses,
        });
    }

    return monthlyData;
}

/**
 * Get previous month metrics for comparison
 */
export async function getPreviousMonthMetrics(
    userId: string
): Promise<CurrentMonthMetrics> {
    const now = new Date();
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Get invoices for previous month
    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: {
                gte: startOfPrevMonth,
                lte: endOfPrevMonth,
            },
        },
    });

    const revenue = invoices.reduce((sum, invoice) => sum + Number(invoice.total), 0);

    // Get expenses for previous month
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            expenseDate: {
                gte: startOfPrevMonth,
                lte: endOfPrevMonth,
            },
        },
    });

    const totalExpenses = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    return {
        revenue,
        expenses: totalExpenses,
        netCashflow: revenue - totalExpenses,
    };
}

/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
}
