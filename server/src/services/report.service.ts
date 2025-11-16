import { PrismaClient } from '@prisma/client';
import PDFDocument from 'pdfkit';
import { getCreditScore } from './credit.service.js';
import { calculateComplianceScore } from './compliance.service.js';
import { calculateGSTSummary } from './gst.service.js';
import { predictNextMonth } from './prediction.service.js';
import { generateAIInsights } from './insights.ai.service.js';
import { getMonthlyData } from './analytics.service.js';

const prisma = new PrismaClient();

/**
 * Generate comprehensive MSME Health Report as PDF
 */
export async function generateMSMEHealthReport(userId: string): Promise<Buffer> {
    // Gather all data
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const creditScore = await getCreditScore(userId);
    const complianceScore = await calculateComplianceScore(userId);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const gstSummary = await calculateGSTSummary(userId, startOfMonth, endOfMonth);

    const monthlyData = await getMonthlyData(userId, 6);
    const prediction = predictNextMonth(monthlyData);
    const aiInsights = await generateAIInsights(userId);

    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50, size: 'A4' });
            const chunks: Buffer[] = [];

            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);

            // Header
            doc.fontSize(24).font('Helvetica-Bold').text('MSME Health Report', { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica').text(user?.businessName || 'Business', { align: 'center' });
            doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, { align: 'center' });
            doc.moveDown(2);

            // Section 1: Credit Score
            doc.fontSize(16).font('Helvetica-Bold').text('Credit Score', 50, doc.y);
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');
            doc.text(`Overall Score: ${creditScore.score}/100 (${creditScore.label})`);
            doc.moveDown(0.3);
            doc.text(`Cashflow Stability: ${creditScore.factors.cashflowStability}/100`);
            doc.text(`Revenue Growth: ${creditScore.factors.revenueGrowth}/100`);
            doc.text(`Expense Management: ${creditScore.factors.expenseManagement}/100`);
            doc.moveDown(1);

            // Section 2: Compliance Score
            doc.fontSize(16).font('Helvetica-Bold').text('Compliance Score');
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');
            doc.text(`Overall Score: ${complianceScore.overallScore}/100`);
            doc.moveDown(0.3);
            doc.text(`Invoice Timeliness: ${complianceScore.invoiceTimeliness}/100`);
            doc.text(`GST Compliance: ${complianceScore.gstCompliance}/100`);
            doc.text(`Filing Punctuality: ${complianceScore.filingPunctuality}/100`);
            doc.text(`Invoice Accuracy: ${complianceScore.invoiceAccuracy}/100`);
            doc.moveDown(1);

            // Section 3: GST Summary
            doc.fontSize(16).font('Helvetica-Bold').text('GST Summary (Current Month)');
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');
            doc.text(`Outward Supplies: ₹${gstSummary.outwardSupplies.toLocaleString('en-IN')}`);
            doc.text(`Input GST Credit: ₹${gstSummary.inputGST.toLocaleString('en-IN')}`);
            doc.text(`Net GST Payable: ₹${gstSummary.netGSTPayable.toLocaleString('en-IN')}`);
            doc.moveDown(1);

            // Section 4: Cashflow Prediction
            doc.fontSize(16).font('Helvetica-Bold').text('Cashflow Prediction');
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');
            doc.text(`Predicted Revenue (Next Month): ₹${prediction.nextMonth.revenue.toLocaleString('en-IN')}`);
            doc.text(`Predicted Expenses (Next Month): ₹${prediction.nextMonth.expenses.toLocaleString('en-IN')}`);
            doc.text(`Predicted Net Cashflow: ₹${prediction.nextMonth.netCashflow.toLocaleString('en-IN')}`);
            doc.text(`Confidence: ${prediction.confidence}`);
            doc.moveDown(1);

            // Section 5: AI Insights
            doc.fontSize(16).font('Helvetica-Bold').text('AI-Powered Insights');
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');

            const topInsights = aiInsights.slice(0, 5);
            topInsights.forEach((insight, index) => {
                doc.fontSize(11).font('Helvetica-Bold').text(`${index + 1}. ${insight.title}`);
                doc.fontSize(10).font('Helvetica').text(insight.message, { indent: 20 });
                doc.moveDown(0.5);
            });

            // Section 6: Recommendations
            doc.addPage();
            doc.fontSize(16).font('Helvetica-Bold').text('Recommendations', 50, 50);
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');

            const allRecommendations = [
                ...creditScore.recommendations,
                ...complianceScore.recommendations,
            ];

            allRecommendations.slice(0, 8).forEach((rec, index) => {
                doc.text(`${index + 1}. ${rec}`);
                doc.moveDown(0.3);
            });

            // Footer
            doc.fontSize(8).font('Helvetica').text(
                'This report is generated automatically based on your business data. For detailed analysis, consult with a financial advisor.',
                50,
                750,
                { align: 'center', width: 500 }
            );

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
}
