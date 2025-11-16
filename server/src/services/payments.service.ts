import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../utils/response.util.js';

const prisma = new PrismaClient();

export interface UPIPaymentSimulation {
    amount: number;
    upiId?: string;
    invoiceId?: string;
    description?: string;
}

export interface UPIQRCode {
    qrData: string;
    upiId: string;
    merchantName: string;
}

/**
 * Simulate a UPI payment
 */
export async function simulateUPIPayment(
    userId: string,
    payment: UPIPaymentSimulation
) {
    const transactionId = `UPI${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create UPI transaction
    const transaction = await prisma.uPITransaction.create({
        data: {
            userId,
            transactionId,
            amount: payment.amount,
            type: 'CREDIT',
            status: 'SUCCESS',
            upiId: payment.upiId || 'customer@upi',
            merchantName: 'Customer Payment',
            description: payment.description || 'Payment received',
        },
    });

    // If linked to an invoice, update invoice payment status
    if (payment.invoiceId) {
        const invoice = await prisma.invoice.findFirst({
            where: { id: payment.invoiceId, userId },
        });

        if (invoice) {
            const newPaidAmount = invoice.paidAmount + payment.amount;
            const paymentStatus =
                newPaidAmount >= invoice.total
                    ? 'PAID'
                    : newPaidAmount > 0
                        ? 'PARTIALLY_PAID'
                        : 'UNPAID';

            await prisma.invoice.update({
                where: { id: payment.invoiceId },
                data: {
                    paidAmount: newPaidAmount,
                    paymentStatus,
                    paidDate: paymentStatus === 'PAID' ? new Date() : invoice.paidDate,
                    paymentMethod: 'UPI',
                },
            });
        }
    }

    return transaction;
}

/**
 * Get UPI transaction history
 */
export async function getUPITransactions(
    userId: string,
    fromDate?: Date,
    toDate?: Date
) {
    const where: any = { userId };

    if (fromDate || toDate) {
        where.transactionDate = {};
        if (fromDate) where.transactionDate.gte = fromDate;
        if (toDate) where.transactionDate.lte = toDate;
    }

    const transactions = await prisma.uPITransaction.findMany({
        where,
        orderBy: { transactionDate: 'desc' },
    });

    return transactions;
}

/**
 * Generate UPI QR code data for business
 */
export async function generateUPIQRCode(userId: string): Promise<UPIQRCode> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!user) {
        throw new NotFoundError('User not found');
    }

    // Generate UPI ID (mock)
    const upiId = `${user.businessName.toLowerCase().replace(/\s+/g, '')}@upi`;

    // Generate UPI QR code data (simplified format)
    // In production, this would follow UPI QR code specification
    const qrData = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(user.businessName)}&cu=INR`;

    return {
        qrData,
        upiId,
        merchantName: user.businessName,
    };
}

/**
 * Mark invoice as paid via UPI
 */
export async function markInvoicePaidViaUPI(
    userId: string,
    invoiceId: string,
    amount: number,
    transactionId?: string
) {
    const invoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
    });

    if (!invoice) {
        throw new NotFoundError('Invoice not found');
    }

    // Create UPI transaction record
    const upiTransaction = await simulateUPIPayment(userId, {
        amount,
        invoiceId,
        description: `Payment for invoice ${invoice.invoiceNumber}`,
    });

    return {
        invoice: await prisma.invoice.findUnique({ where: { id: invoiceId } }),
        transaction: upiTransaction,
    };
}

/**
 * Get payment analytics
 */
export async function getPaymentAnalytics(userId: string) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const transactions = await prisma.uPITransaction.findMany({
        where: {
            userId,
            transactionDate: { gte: thirtyDaysAgo },
        },
    });

    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    const successfulTransactions = transactions.filter(t => t.status === 'SUCCESS').length;
    const successRate = transactions.length > 0 ? (successfulTransactions / transactions.length) * 100 : 0;

    const invoices = await prisma.invoice.findMany({
        where: {
            userId,
            invoiceDate: { gte: thirtyDaysAgo },
        },
    });

    const paidInvoices = invoices.filter(i => i.paymentStatus === 'PAID').length;
    const collectionRate = invoices.length > 0 ? (paidInvoices / invoices.length) * 100 : 0;

    return {
        last30Days: {
            totalTransactions: transactions.length,
            totalAmount,
            successRate,
            collectionRate,
        },
        recentTransactions: transactions.slice(0, 10),
    };
}

/**
 * Simulate payment delay
 */
export async function simulatePaymentDelay(
    userId: string,
    invoiceId: string,
    delayDays: number
) {
    const invoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
    });

    if (!invoice) {
        throw new NotFoundError('Invoice not found');
    }

    const dueDate = invoice.dueDate || new Date(invoice.invoiceDate);
    dueDate.setDate(dueDate.getDate() + delayDays);

    await prisma.invoice.update({
        where: { id: invoiceId },
        data: {
            dueDate,
            paymentStatus: 'OVERDUE',
        },
    });

    return { message: `Payment delayed by ${delayDays} days`, dueDate };
}
