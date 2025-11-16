import { PrismaClient, ExpenseCategory } from '@prisma/client';
import { NotFoundError } from '../utils/response.util.js';

const prisma = new PrismaClient();

export interface CreateExpenseInput {
    vendorName: string;
    category: ExpenseCategory;
    amount: number;
    gstAmount?: number;
    gstApplicable?: boolean;
    expenseDate: Date;
    description?: string;
    billImageUrl?: string;
}

export interface UpdateExpenseInput {
    vendorName?: string;
    category?: ExpenseCategory;
    amount?: number;
    gstAmount?: number;
    gstApplicable?: boolean;
    expenseDate?: Date;
    description?: string;
}

/**
 * Create a new expense
 */
export async function createExpense(userId: string, input: CreateExpenseInput) {
    const expense = await prisma.expense.create({
        data: {
            userId,
            vendorName: input.vendorName,
            category: input.category,
            amount: input.amount,
            gstAmount: input.gstAmount || 0,
            gstApplicable: input.gstApplicable || false,
            expenseDate: input.expenseDate,
            description: input.description,
            billImageUrl: input.billImageUrl,
        },
    });

    return expense;
}

/**
 * Get all expenses for a user with optional date filtering
 */
export async function getExpenses(
    userId: string,
    fromDate?: Date,
    toDate?: Date
) {
    const where: any = { userId };

    if (fromDate || toDate) {
        where.expenseDate = {};
        if (fromDate) where.expenseDate.gte = fromDate;
        if (toDate) where.expenseDate.lte = toDate;
    }

    const expenses = await prisma.expense.findMany({
        where,
        orderBy: { expenseDate: 'desc' },
    });

    return expenses;
}

/**
 * Get a single expense by ID
 */
export async function getExpenseById(userId: string, expenseId: string) {
    const expense = await prisma.expense.findFirst({
        where: {
            id: expenseId,
            userId,
        },
    });

    if (!expense) {
        throw new NotFoundError('Expense not found');
    }

    return expense;
}

/**
 * Update an expense
 */
export async function updateExpense(
    userId: string,
    expenseId: string,
    input: UpdateExpenseInput
) {
    const existingExpense = await prisma.expense.findFirst({
        where: { id: expenseId, userId },
    });

    if (!existingExpense) {
        throw new NotFoundError('Expense not found');
    }

    const expense = await prisma.expense.update({
        where: { id: expenseId },
        data: input,
    });

    return expense;
}

/**
 * Delete an expense
 */
export async function deleteExpense(userId: string, expenseId: string) {
    const expense = await prisma.expense.findFirst({
        where: { id: expenseId, userId },
    });

    if (!expense) {
        throw new NotFoundError('Expense not found');
    }

    await prisma.expense.delete({
        where: { id: expenseId },
    });

    return { message: 'Expense deleted successfully' };
}

/**
 * Get expense summary for a date range
 */
export async function getExpenseSummary(
    userId: string,
    fromDate?: Date,
    toDate?: Date
) {
    const where: any = { userId };

    if (fromDate || toDate) {
        where.expenseDate = {};
        if (fromDate) where.expenseDate.gte = fromDate;
        if (toDate) where.expenseDate.lte = toDate;
    }

    const expenses = await prisma.expense.findMany({ where });

    const totalAmount = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount),
        0
    );

    const totalGstCredit = expenses
        .filter(expense => expense.gstApplicable)
        .reduce((sum, expense) => sum + Number(expense.gstAmount), 0);

    const categoryBreakdown = expenses.reduce((acc, expense) => {
        const category = expense.category;
        if (!acc[category]) {
            acc[category] = 0;
        }
        acc[category] += Number(expense.amount);
        return acc;
    }, {} as Record<string, number>);

    return {
        totalAmount,
        totalGstCredit,
        categoryBreakdown,
        count: expenses.length,
    };
}
