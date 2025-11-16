import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface LedgerSummary {
    totalDebits: number;
    totalCredits: number;
    balance: number;
    entries: any[];
}

/**
 * Generate ledger entries for an invoice (sales)
 */
export async function generateInvoiceLedgerEntries(invoiceId: string) {
    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: { customer: true },
    });

    if (!invoice) {
        throw new Error('Invoice not found');
    }

    const entries = [];

    // Entry 1: Debit Accounts Receivable, Credit Sales
    const salesEntry = await prisma.ledgerEntry.create({
        data: {
            userId: invoice.userId,
            entryDate: invoice.invoiceDate,
            entryType: 'SALES',
            accountType: 'REVENUE',
            debitAccount: 'Accounts Receivable',
            creditAccount: 'Sales Revenue',
            amount: invoice.subtotal,
            description: `Sales to ${invoice.customer.name} - Invoice ${invoice.invoiceNumber}`,
            referenceType: 'INVOICE',
            referenceId: invoice.id,
            invoiceId: invoice.id,
        },
    });
    entries.push(salesEntry);

    // Entry 2: GST Output (if applicable)
    const totalGST = invoice.cgst + invoice.sgst + invoice.igst;
    if (totalGST > 0) {
        const gstEntry = await prisma.ledgerEntry.create({
            data: {
                userId: invoice.userId,
                entryDate: invoice.invoiceDate,
                entryType: 'GST_OUTPUT',
                accountType: 'LIABILITY',
                debitAccount: 'Accounts Receivable',
                creditAccount: 'GST Output Liability',
                amount: totalGST,
                description: `GST on Invoice ${invoice.invoiceNumber}`,
                referenceType: 'INVOICE',
                referenceId: invoice.id,
                invoiceId: invoice.id,
            },
        });
        entries.push(gstEntry);
    }

    // Entry 3: When payment is received
    if (invoice.paymentStatus === 'PAID' && invoice.paidDate) {
        const paymentEntry = await prisma.ledgerEntry.create({
            data: {
                userId: invoice.userId,
                entryDate: invoice.paidDate,
                entryType: 'PAYMENT_RECEIVED',
                accountType: 'ASSET',
                debitAccount: invoice.paymentMethod === 'UPI' ? 'Bank Account' : 'Cash',
                creditAccount: 'Accounts Receivable',
                amount: invoice.total,
                description: `Payment received for Invoice ${invoice.invoiceNumber}`,
                referenceType: 'INVOICE',
                referenceId: invoice.id,
                invoiceId: invoice.id,
            },
        });
        entries.push(paymentEntry);
    }

    return entries;
}

/**
 * Generate ledger entries for an expense (purchase)
 */
export async function generateExpenseLedgerEntries(expenseId: string) {
    const expense = await prisma.expense.findUnique({
        where: { id: expenseId },
    });

    if (!expense) {
        throw new Error('Expense not found');
    }

    const entries = [];

    // Entry 1: Debit Expense Account, Credit Accounts Payable
    const expenseEntry = await prisma.ledgerEntry.create({
        data: {
            userId: expense.userId,
            entryDate: expense.expenseDate,
            entryType: 'EXPENSE',
            accountType: 'EXPENSE',
            debitAccount: getCategoryAccount(expense.category),
            creditAccount: 'Accounts Payable',
            amount: expense.amount,
            description: `${expense.category} expense - ${expense.vendorName}`,
            referenceType: 'EXPENSE',
            referenceId: expense.id,
            expenseId: expense.id,
        },
    });
    entries.push(expenseEntry);

    // Entry 2: GST Input (if applicable)
    if (expense.gstApplicable && expense.gstAmount > 0) {
        const gstEntry = await prisma.ledgerEntry.create({
            data: {
                userId: expense.userId,
                entryDate: expense.expenseDate,
                entryType: 'GST_INPUT',
                accountType: 'ASSET',
                debitAccount: 'GST Input Credit',
                creditAccount: 'Accounts Payable',
                amount: expense.gstAmount,
                description: `GST on expense from ${expense.vendorName}`,
                referenceType: 'EXPENSE',
                referenceId: expense.id,
                expenseId: expense.id,
            },
        });
        entries.push(gstEntry);
    }

    // Entry 3: Payment made (assuming immediate payment for simplicity)
    const paymentEntry = await prisma.ledgerEntry.create({
        data: {
            userId: expense.userId,
            entryDate: expense.expenseDate,
            entryType: 'PAYMENT_MADE',
            accountType: 'ASSET',
            debitAccount: 'Accounts Payable',
            creditAccount: 'Bank Account',
            amount: expense.amount + expense.gstAmount,
            description: `Payment to ${expense.vendorName}`,
            referenceType: 'EXPENSE',
            referenceId: expense.id,
            expenseId: expense.id,
        },
    });
    entries.push(paymentEntry);

    return entries;
}

/**
 * Get ledger for a user
 */
export async function getLedger(
    userId: string,
    fromDate?: Date,
    toDate?: Date
): Promise<LedgerSummary> {
    const where: any = { userId };

    if (fromDate || toDate) {
        where.entryDate = {};
        if (fromDate) where.entryDate.gte = fromDate;
        if (toDate) where.entryDate.lte = toDate;
    }

    const entries = await prisma.ledgerEntry.findMany({
        where,
        orderBy: { entryDate: 'desc' },
    });

    const totalDebits = entries.reduce((sum, entry) => {
        // Debit entries increase assets/expenses
        if (['ASSET', 'EXPENSE'].includes(entry.accountType)) {
            return sum + entry.amount;
        }
        return sum;
    }, 0);

    const totalCredits = entries.reduce((sum, entry) => {
        // Credit entries increase liabilities/revenue
        if (['LIABILITY', 'REVENUE'].includes(entry.accountType)) {
            return sum + entry.amount;
        }
        return sum;
    }, 0);

    return {
        totalDebits,
        totalCredits,
        balance: totalDebits - totalCredits,
        entries,
    };
}

/**
 * Get account balance
 */
export async function getAccountBalance(userId: string, accountName: string) {
    const entries = await prisma.ledgerEntry.findMany({
        where: {
            userId,
            OR: [{ debitAccount: accountName }, { creditAccount: accountName }],
        },
    });

    let balance = 0;

    entries.forEach(entry => {
        if (entry.debitAccount === accountName) {
            balance += entry.amount;
        }
        if (entry.creditAccount === accountName) {
            balance -= entry.amount;
        }
    });

    return { accountName, balance };
}

/**
 * Get trial balance
 */
export async function getTrialBalance(userId: string) {
    const entries = await prisma.ledgerEntry.findMany({
        where: { userId },
    });

    const accounts: Record<string, { debits: number; credits: number }> = {};

    entries.forEach(entry => {
        if (!accounts[entry.debitAccount]) {
            accounts[entry.debitAccount] = { debits: 0, credits: 0 };
        }
        if (!accounts[entry.creditAccount]) {
            accounts[entry.creditAccount] = { debits: 0, credits: 0 };
        }

        accounts[entry.debitAccount].debits += entry.amount;
        accounts[entry.creditAccount].credits += entry.amount;
    });

    const trialBalance = Object.entries(accounts).map(([account, amounts]) => ({
        account,
        debits: amounts.debits,
        credits: amounts.credits,
        balance: amounts.debits - amounts.credits,
    }));

    const totalDebits = trialBalance.reduce((sum, acc) => sum + acc.debits, 0);
    const totalCredits = trialBalance.reduce((sum, acc) => sum + acc.credits, 0);

    return {
        accounts: trialBalance,
        totalDebits,
        totalCredits,
        balanced: Math.abs(totalDebits - totalCredits) < 0.01,
    };
}

function getCategoryAccount(category: string): string {
    const categoryMap: Record<string, string> = {
        RENT: 'Rent Expense',
        SALARY: 'Salary Expense',
        UTILITIES: 'Utilities Expense',
        RAW_MATERIAL: 'Raw Materials',
        OTHER: 'Miscellaneous Expense',
    };

    return categoryMap[category] || 'General Expense';
}

/**
 * Auto-generate ledger entries for existing invoices and expenses
 */
export async function autoGenerateLedgerEntries(userId: string) {
    // Get all invoices without ledger entries
    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            ledgerEntries: { none: {} },
        },
    });

    // Get all expenses without ledger entries
    const expenses = await prisma.expense.findMany({
        where: {
            userId,
            ledgerEntries: { none: {} },
        },
    });

    let generatedCount = 0;

    for (const invoice of invoices) {
        await generateInvoiceLedgerEntries(invoice.id);
        generatedCount++;
    }

    for (const expense of expenses) {
        await generateExpenseLedgerEntries(expense.id);
        generatedCount++;
    }

    return {
        message: `Generated ledger entries for ${generatedCount} transactions`,
        invoicesProcessed: invoices.length,
        expensesProcessed: expenses.length,
    };
}
