import PDFDocument from 'pdfkit';
import { Readable } from 'stream';

interface InvoiceData {
    invoiceNumber: string;
    invoiceDate: Date;
    user: {
        businessName: string;
        gstNumber: string | null;
        email: string;
    };
    customer: {
        name: string;
        address: string;
        gstNumber: string | null;
    };
    lineItems: Array<{
        description: string;
        quantity: number;
        rate: number;
        gstPercent: number;
        amount: number;
        gstAmount: number;
    }>;
    subtotal: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
}

/**
 * Format currency in INR
 */
function formatCurrency(amount: number): string {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Format date
 */
function formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

/**
 * Generate invoice PDF
 */
export async function generateInvoicePDF(invoiceData: InvoiceData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50, size: 'A4' });
            const chunks: Buffer[] = [];

            // Collect PDF data
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            // Header
            doc.fontSize(20).font('Helvetica-Bold').text('TAX INVOICE', { align: 'center' });
            doc.moveDown(0.5);

            // Business details (left side)
            doc.fontSize(10).font('Helvetica-Bold').text('From:', 50, 100);
            doc.fontSize(12).font('Helvetica-Bold').text(invoiceData.user.businessName, 50, 115);
            doc.fontSize(9).font('Helvetica');
            if (invoiceData.user.gstNumber) {
                doc.text(`GSTIN: ${invoiceData.user.gstNumber}`, 50, 130);
            }
            doc.text(`Email: ${invoiceData.user.email}`, 50, 145);

            // Invoice details (right side)
            doc.fontSize(10).font('Helvetica-Bold').text('Invoice Details:', 350, 100);
            doc.fontSize(9).font('Helvetica');
            doc.text(`Invoice No: ${invoiceData.invoiceNumber}`, 350, 115);
            doc.text(`Date: ${formatDate(invoiceData.invoiceDate)}`, 350, 130);

            // Customer details
            doc.fontSize(10).font('Helvetica-Bold').text('Bill To:', 50, 180);
            doc.fontSize(12).font('Helvetica-Bold').text(invoiceData.customer.name, 50, 195);
            doc.fontSize(9).font('Helvetica');
            doc.text(invoiceData.customer.address, 50, 210, { width: 250 });
            if (invoiceData.customer.gstNumber) {
                doc.text(`GSTIN: ${invoiceData.customer.gstNumber}`, 50, 240);
            }

            // Line items table
            const tableTop = 280;
            doc.fontSize(9).font('Helvetica-Bold');

            // Table headers
            doc.text('Description', 50, tableTop);
            doc.text('Qty', 280, tableTop, { width: 40, align: 'right' });
            doc.text('Rate', 330, tableTop, { width: 60, align: 'right' });
            doc.text('GST%', 400, tableTop, { width: 40, align: 'right' });
            doc.text('Amount', 450, tableTop, { width: 90, align: 'right' });

            // Draw line under headers
            doc.moveTo(50, tableTop + 15).lineTo(540, tableTop + 15).stroke();

            // Table rows
            doc.font('Helvetica');
            let yPosition = tableTop + 25;

            invoiceData.lineItems.forEach((item) => {
                doc.text(item.description, 50, yPosition, { width: 220 });
                doc.text(item.quantity.toString(), 280, yPosition, { width: 40, align: 'right' });
                doc.text(formatCurrency(item.rate), 330, yPosition, { width: 60, align: 'right' });
                doc.text(`${item.gstPercent}%`, 400, yPosition, { width: 40, align: 'right' });
                doc.text(formatCurrency(item.amount), 450, yPosition, { width: 90, align: 'right' });
                yPosition += 25;
            });

            // Draw line before totals
            yPosition += 10;
            doc.moveTo(50, yPosition).lineTo(540, yPosition).stroke();
            yPosition += 15;

            // Totals
            doc.font('Helvetica');
            doc.text('Subtotal:', 380, yPosition);
            doc.text(formatCurrency(invoiceData.subtotal), 450, yPosition, { width: 90, align: 'right' });
            yPosition += 20;

            if (invoiceData.cgst > 0) {
                doc.text('CGST:', 380, yPosition);
                doc.text(formatCurrency(invoiceData.cgst), 450, yPosition, { width: 90, align: 'right' });
                yPosition += 20;
            }

            if (invoiceData.sgst > 0) {
                doc.text('SGST:', 380, yPosition);
                doc.text(formatCurrency(invoiceData.sgst), 450, yPosition, { width: 90, align: 'right' });
                yPosition += 20;
            }

            if (invoiceData.igst > 0) {
                doc.text('IGST:', 380, yPosition);
                doc.text(formatCurrency(invoiceData.igst), 450, yPosition, { width: 90, align: 'right' });
                yPosition += 20;
            }

            // Draw line before grand total
            doc.moveTo(380, yPosition).lineTo(540, yPosition).stroke();
            yPosition += 15;

            // Grand total
            doc.fontSize(11).font('Helvetica-Bold');
            doc.text('Total Amount:', 380, yPosition);
            doc.text(formatCurrency(invoiceData.total), 450, yPosition, { width: 90, align: 'right' });

            // Footer
            doc.fontSize(8).font('Helvetica').text(
                'This is a computer-generated invoice and does not require a signature.',
                50,
                750,
                { align: 'center', width: 500 }
            );

            // Finalize PDF
            doc.end();
        } catch (error) {
            reject(error);
        }
    });
}
