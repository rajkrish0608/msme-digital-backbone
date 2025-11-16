# MSME Digital Backbone

A production-ready MVP web application for Indian micro and small businesses - providing credit, compliance & payments stack.

## 🚀 Features

### Core Features
- **Authentication**: Secure JWT-based login and registration
- **Invoice Management**: Create, view, and download GST-compliant invoices as PDFs
- **Expense Tracking**: Manual entry or OCR-powered bill upload
- **Dashboard Analytics**: Revenue, expenses, cashflow with 6-month trends
- **Cashflow Prediction**: AI-powered predictions for next month
- **GST Compliance**: Summary reports with CSV/JSON export
- **Credit Scoring**: Business health assessment with recommendations

### 🆕 New Features (Just Added!)
- **Invoice Factoring**: Get immediate cash by factoring pending invoices
- **Compliance Dashboard**: Monitor GST, invoice, and expense compliance with scores
- **GST Filing Assistant**: Preview, validate, and file GST returns in one click
- **Automated Ledger**: Automatic bookkeeping with trial balance
- **UPI Payments**: Simulate and track UPI payment transactions
- **AI-Powered Insights**: Get smart recommendations, risk alerts, and opportunities
- **Working Capital Metrics**: Track current ratio, quick ratio, and cash conversion cycle
- **Credit Underwriting**: Automated credit assessment for loan applications
- **Health Reports**: Comprehensive business health analysis

## 🛠 Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite
- Material-UI (MUI)
- React Router
- Axios
- Recharts

**Backend:**
- Node.js + TypeScript
- Express.js
- Prisma ORM
- PostgreSQL
- JWT Authentication
- PDFKit for invoice generation
- Mock OCR service

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- npm or yarn package manager

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

This installs dependencies for both client and server workspaces.

### 2. Setup PostgreSQL Database

Make sure PostgreSQL is running, then create the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE msme_db;

# Exit psql
\q
```

### 3. Configure Environment Variables

The server `.env` file has been created with default values. Update if needed:

```bash
cd server
# Edit .env file if your PostgreSQL credentials are different
```

Default configuration:
- Database: `postgresql://postgres:postgres@localhost:5432/msme_db`
- Backend Port: `3000`
- Frontend Port: `5173`

### 4. Run Database Migrations

```bash
npm run db:migrate
```

This creates all necessary tables in your database.

### 5. Seed Database with Demo Data

```bash
npm run db:seed
```

This creates:
- **Demo user**: `demo@msme.com` / `Demo@123`
- 5 sample customers
- 10 sample invoices (last 6 months)
- 15 sample expenses (last 6 months)

### 6. Start Development Servers

```bash
npm run dev
```

This starts both:
- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

## 🧪 Testing the Application

### 1. Access the Application

Open your browser and navigate to: http://localhost:5173

### 2. Login with Demo Credentials

```
Email: demo@msme.com
Password: Demo@123
```

### 3. Test Features

**Dashboard:**
- View current month metrics (revenue, expenses, cashflow)
- See 6-month trend chart
- Check cashflow predictions
- Read financial insights

**Invoices:**
- View list of existing invoices
- Click on an invoice to view details
- Download invoice as PDF
- Create new invoice (coming soon in UI)

**Expenses:**
- View list of expenses
- See month-to-date totals
- Check input GST credit
- Upload bill for OCR (coming soon in UI)

**GST Overview:**
- View GST summary for date range
- See outward supplies, input GST, net payable
- Export as CSV or JSON (coming soon in UI)

**Credit Health:**
- View business credit score (0-100)
- See factor breakdown
- Read recommendations (coming soon in UI)

### 4. Test API Endpoints Directly

You can test the backend API using curl or Postman:

```bash
# Health check
curl http://localhost:3000/health

# Register new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Test Business",
    "email": "test@example.com",
    "password": "Test@123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@msme.com",
    "password": "Demo@123"
  }'

# Get dashboard (replace TOKEN with JWT from login)
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer TOKEN"
```

## 📁 Project Structure

```
msme-digital-backbone/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── api/           # API client functions
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Page components
│   │   ├── styles/        # Theme and styles
│   │   └── types/         # TypeScript types
│   └── package.json
├── server/                # Backend Express application
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utility functions
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.ts        # Seed script
│   └── package.json
└── package.json           # Root package.json
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard data

### Invoices
- `GET /api/invoices` - List all invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice
- `GET /api/invoices/:id/pdf` - Download invoice PDF

### Expenses
- `GET /api/expenses` - List all expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/summary` - Get expense summary
- `POST /api/expenses/ocr-upload` - Upload bill for OCR

### GST
- `GET /api/gst/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` - Get GST summary
- `GET /api/gst/summary/current-month` - Current month GST
- `GET /api/gst/summary/current-quarter` - Current quarter GST
- `GET /api/gst/export?from=YYYY-MM-DD&to=YYYY-MM-DD&format=csv|json` - Export GST data

### Credit
- `GET /api/credit/score` - Get credit score

## 🎯 Current Implementation Status

### ✅ Completed (Backend)
- Authentication system with JWT
- Invoice CRUD with PDF generation
- Expense CRUD with mock OCR
- Dashboard analytics and predictions
- GST calculations and export
- Credit scoring algorithm
- All API endpoints functional

### ✅ Completed (Frontend)
- Authentication UI (Login/Register)
- App layout with navigation
- Routing setup
- API client with interceptors
- Protected routes

### 🚧 In Progress (Frontend UI)
- Dashboard with charts (placeholder ready)
- Invoice management UI (placeholder ready)
- Expense management UI (placeholder ready)
- GST overview UI (placeholder ready)
- Credit health UI (placeholder ready)

## 🐛 Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. Ensure PostgreSQL is running: `pg_ctl status`
2. Check credentials in `server/.env`
3. Verify database exists: `psql -U postgres -l`

### Port Already in Use

If port 3000 or 5173 is already in use:

1. Change PORT in `server/.env`
2. Change port in `client/vite.config.ts`
3. Update VITE_API_URL in `client/.env`

### Module Not Found Errors

Run `npm install` again to ensure all dependencies are installed.

### Prisma Client Errors

If you see Prisma client errors:

```bash
cd server
npm run db:generate
```

## 📝 Development Commands

```bash
# Install all dependencies
npm install

# Start both frontend and backend
npm run dev

# Start backend only
npm run dev:server

# Start frontend only
npm run dev:client

# Build for production
npm run build

# Run database migrations
npm run db:migrate

# Seed database
npm run db:seed

# Open Prisma Studio (Database GUI)
npm run db:studio
```

## 🔐 Security Notes

- JWT secret should be changed in production
- Passwords are hashed with bcrypt (10 salt rounds)
- CORS is configured for frontend URL
- Input validation on both frontend and backend
- SQL injection prevention via Prisma parameterized queries

## 🚀 Future Enhancements

### Phase 2
- Complete frontend UI implementation
- Real OCR integration (Tesseract.js)
- Multi-user support with staff roles
- Real-time notifications
- Invoice payment tracking
- Recurring invoices

### Phase 3
- Mobile app (React Native)
- Advanced ML models for predictions
- Automated GST filing
- Bank account integration
- UPI payment links
- Multi-currency support

## 📄 License

This project is for demonstration purposes.

## 👥 Demo Credentials

**Email**: demo@msme.com  
**Password**: Demo@123

---

Built with ❤️ for Indian MSMEs
