import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import invoiceRoutes from './routes/invoice.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import gstRoutes from './routes/gst.routes.js';
import creditRoutes from './routes/credit.routes.js';
import factoringRoutes from './routes/factoring.routes.js';
import complianceRoutes from './routes/compliance.routes.js';
import paymentsRoutes from './routes/payments.routes.js';
import ledgerRoutes from './routes/ledger.routes.js';
import insightsRoutes from './routes/insights.routes.js';
import workingCapitalRoutes from './routes/working-capital.routes.js';
import reportRoutes from './routes/report.routes.js';
import gstFilingRoutes from './routes/gst-filing.routes.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middleware
app.use(helmet());
app.use(cors({
    origin: FRONTEND_URL,
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', message: 'MSME Digital Backbone API is running' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/gst', gstRoutes);
app.use('/api/credit', creditRoutes);
app.use('/api/factoring', factoringRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/working-capital', workingCapitalRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/gst-filing', gstFilingRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
