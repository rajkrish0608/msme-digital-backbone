# Design Document

## Overview

The MSME Digital Backbone is a full-stack web application built with a modern TypeScript-based architecture. The system follows a three-tier architecture with a React frontend, Node.js/Express backend, and PostgreSQL database. The application emphasizes modularity, type safety, and clean separation of concerns to enable rapid development and easy maintenance.

### Key Design Principles

- **Type Safety**: TypeScript throughout the stack for compile-time error detection
- **Modularity**: Clear separation between presentation, business logic, and data layers
- **API-First**: RESTful API design enabling future mobile app integration
- **Security**: JWT-based authentication with encrypted credentials
- **Scalability**: Stateless backend design for horizontal scaling
- **Demo-Ready**: Mock implementations for AI/ML features with clear upgrade paths

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend - React + TypeScript"
        UI[UI Components]
        Pages[Pages/Routes]
        Hooks[Custom Hooks]
        API[API Client]
    end
    
    subgraph "Backend - Node.js + Express"
        Routes[Route Handlers]
        Controllers[Controllers]
        Services[Business Logic Services]
        Utils[Utilities]
    end
    
    subgraph "Data Layer"
        Prisma[Prisma ORM]
        DB[(PostgreSQL)]
    end
    
    subgraph "External Services"
        OCR[OCR Service]
        PDF[PDF Generator]
    end
    
    UI --> Pages
    Pages --> Hooks
    Hooks --> API
    API -->|HTTP/JSON| Routes
    Routes --> Controllers
    Controllers --> Services
    Services --> Prisma
    Services --> OCR
    Services --> PDF
    Prisma --> DB
```

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- Vite for build tooling and dev server
- Material-UI (MUI) for component library
- React Router for navigation
- Axios for HTTP requests
- Recharts for data visualization

**Backend:**
- Node.js 18+ with TypeScript
- Express.js for REST API
- Prisma as ORM
- PostgreSQL 14+ for database
- jsonwebtoken for JWT auth
- bcrypt for password hashing
- multer for file uploads
- Tesseract.js for OCR (or mock implementation)
- PDFKit for PDF generation

**Development:**
- ESLint + Prettier for code quality
- dotenv for environment configuration
- ts-node for TypeScript execution
- nodemon for development hot reload

## Components and Interfaces

### Frontend Component Structure

```
src/
├── main.tsx                 # Application entry point
├── App.tsx                  # Root component with routing
├── pages/                   # Page components
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Dashboard.tsx
│   ├── Invoices.tsx
│   ├── InvoiceDetail.tsx
│   ├── InvoiceForm.tsx
│   ├── Expenses.tsx
│   ├── ExpenseForm.tsx
│   ├── GSTOverview.tsx
│   └── CreditHealth.tsx
├── components/              # Reusable UI components
│   ├── Layout/
│   │   ├── AppLayout.tsx
│   │   ├── Navbar.tsx
│   │   └── Sidebar.tsx
│   ├── Dashboard/
│   │   ├── MetricCard.tsx
│   │   ├── CashflowChart.tsx
│   │   ├── InsightCard.tsx
│   │   └── PredictionCard.tsx
│   ├── Invoice/
│   │   ├── InvoiceTable.tsx
│   │   ├── InvoiceLineItems.tsx
│   │   └── InvoicePreview.tsx
│   ├── Expense/
│   │   ├── ExpenseTable.tsx
│   │   ├── ExpenseUpload.tsx
│   │   └── OCRResultForm.tsx
│   ├── GST/
│   │   ├── GSTSummaryCard.tsx
│   │   └── GSTExport.tsx
│   └── Common/
│       ├── LoadingSpinner.tsx
│       ├── ErrorBoundary.tsx
│       └── ProtectedRoute.tsx
├── hooks/                   # Custom React hooks
│   ├── useAuth.ts
│   ├── useDashboard.ts
│   ├── useInvoices.ts
│   ├── useExpenses.ts
│   └── useGST.ts
├── api/                     # API client functions
│   ├── client.ts           # Axios instance with interceptors
│   ├── auth.ts
│   ├── dashboard.ts
│   ├── invoices.ts
│   ├── expenses.ts
│   └── gst.ts
├── types/                   # TypeScript type definitions
│   ├── auth.types.ts
│   ├── invoice.types.ts
│   ├── expense.types.ts
│   └── dashboard.types.ts
├── utils/                   # Utility functions
│   ├── currency.ts         # INR formatting
│   ├── date.ts             # Date formatting
│   └── validation.ts       # Form validation
└── styles/                  # Global styles
    └── theme.ts            # MUI theme configuration
```

### Backend Service Structure

```
src/
├── server.ts               # Express server setup
├── routes/                 # Route definitions
│   ├── auth.routes.ts
│   ├── dashboard.routes.ts
│   ├── invoice.routes.ts
│   ├── expense.routes.ts
│   ├── gst.routes.ts
│   └── credit.routes.ts
├── controllers/            # Request handlers
│   ├── auth.controller.ts
│   ├── dashboard.controller.ts
│   ├── invoice.controller.ts
│   ├── expense.controller.ts
│   ├── gst.controller.ts
│   └── credit.controller.ts
├── services/               # Business logic
│   ├── auth.service.ts
│   ├── invoice.service.ts
│   ├── expense.service.ts
│   ├── gst.service.ts
│   ├── ocr.service.ts
│   ├── pdf.service.ts
│   ├── analytics.service.ts
│   ├── prediction.service.ts
│   └── credit.service.ts
├── middleware/             # Express middleware
│   ├── auth.middleware.ts
│   ├── validation.middleware.ts
│   └── error.middleware.ts
├── utils/                  # Utility functions
│   ├── jwt.util.ts
│   ├── password.util.ts
│   └── response.util.ts
├── types/                  # TypeScript types
│   └── express.d.ts       # Extended Express types
└── prisma/                 # Database schema and migrations
    ├── schema.prisma
    └── seed.ts
```

### Key Interfaces

**Authentication Types:**
```typescript
interface RegisterRequest {
  businessName: string;
  email: string;
  password: string;
  gstNumber?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    businessName: string;
    gstNumber?: string;
  };
}

interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}
```

**Invoice Types:**
```typescript
interface InvoiceLineItem {
  description: string;
  quantity: number;
  rate: number;
  gstPercent: number;
  amount: number;
  gstAmount: number;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  invoiceDate: Date;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  status: 'draft' | 'issued' | 'paid';
  createdAt: Date;
  updatedAt: Date;
}
```

**Expense Types:**
```typescript
interface Expense {
  id: string;
  userId: string;
  vendorName: string;
  category: 'rent' | 'salary' | 'utilities' | 'raw_material' | 'other';
  amount: number;
  gstAmount: number;
  gstApplicable: boolean;
  expenseDate: Date;
  description?: string;
  billImageUrl?: string;
  createdAt: Date;
}

interface OCRResult {
  vendorName: string;
  amount: number;
  gstAmount: number;
  dateGuess?: string;
  confidence: number;
}
```

**Dashboard Types:**
```typescript
interface DashboardSummary {
  currentMonth: {
    revenue: number;
    expenses: number;
    netCashflow: number;
  };
  chartData: MonthlyData[];
  prediction: CashflowPrediction;
  insights: Insight[];
}

interface MonthlyData {
  month: string;
  revenue: number;
  expenses: number;
}

interface CashflowPrediction {
  nextMonth: {
    revenue: number;
    expenses: number;
    netCashflow: number;
  };
  confidence: 'low' | 'medium' | 'high';
  disclaimer: string;
}

interface Insight {
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
}
```

**Credit Score Types:**
```typescript
interface CreditInput {
  monthlyRevenue: number[];
  monthlyExpenses: number[];
  revenueVariance: number;
  avgCashflow: number;
  overdueInvoices: number;
}

interface CreditScoreResult {
  score: number; // 0-100
  label: 'Low' | 'Medium' | 'High';
  factors: {
    cashflowStability: number;
    revenueGrowth: number;
    expenseManagement: number;
  };
  recommendations: string[];
}
```

## Data Models

### Database Schema (Prisma)

```prisma
model User {
  id           String    @id @default(uuid())
  email        String    @unique
  password     String
  businessName String
  gstNumber    String?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  
  invoices     Invoice[]
  expenses     Expense[]
  customers    Customer[]
}

model Customer {
  id        String    @id @default(uuid())
  userId    String
  name      String
  address   String
  phone     String?
  email     String?
  gstNumber String?
  createdAt DateTime  @default(now())
  
  user      User      @relation(fields: [userId], references: [id])
  invoices  Invoice[]
  
  @@index([userId])
}

model Invoice {
  id            String         @id @default(uuid())
  invoiceNumber String         @unique
  userId        String
  customerId    String
  invoiceDate   DateTime
  subtotal      Decimal        @db.Decimal(10, 2)
  cgst          Decimal        @db.Decimal(10, 2)
  sgst          Decimal        @db.Decimal(10, 2)
  igst          Decimal        @db.Decimal(10, 2)
  total         Decimal        @db.Decimal(10, 2)
  status        InvoiceStatus  @default(DRAFT)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  
  user          User           @relation(fields: [userId], references: [id])
  customer      Customer       @relation(fields: [customerId], references: [id])
  lineItems     InvoiceLineItem[]
  
  @@index([userId])
  @@index([customerId])
  @@index([invoiceDate])
}

model InvoiceLineItem {
  id          String   @id @default(uuid())
  invoiceId   String
  description String
  quantity    Decimal  @db.Decimal(10, 2)
  rate        Decimal  @db.Decimal(10, 2)
  gstPercent  Decimal  @db.Decimal(5, 2)
  amount      Decimal  @db.Decimal(10, 2)
  gstAmount   Decimal  @db.Decimal(10, 2)
  
  invoice     Invoice  @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  
  @@index([invoiceId])
}

model Expense {
  id             String          @id @default(uuid())
  userId         String
  vendorName     String
  category       ExpenseCategory
  amount         Decimal         @db.Decimal(10, 2)
  gstAmount      Decimal         @db.Decimal(10, 2) @default(0)
  gstApplicable  Boolean         @default(false)
  expenseDate    DateTime
  description    String?
  billImageUrl   String?
  createdAt      DateTime        @default(now())
  
  user           User            @relation(fields: [userId], references: [id])
  
  @@index([userId])
  @@index([expenseDate])
}

enum InvoiceStatus {
  DRAFT
  ISSUED
  PAID
}

enum ExpenseCategory {
  RENT
  SALARY
  UTILITIES
  RAW_MATERIAL
  OTHER
}
```

### Data Relationships

- **User → Invoices**: One-to-Many (A user can have multiple invoices)
- **User → Expenses**: One-to-Many (A user can have multiple expenses)
- **User → Customers**: One-to-Many (A user can have multiple customers)
- **Customer → Invoices**: One-to-Many (A customer can have multiple invoices)
- **Invoice → LineItems**: One-to-Many (An invoice has multiple line items)

## Error Handling

### Frontend Error Handling

**API Error Interceptor:**
```typescript
// Axios interceptor for consistent error handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

**Error Boundary Component:**
- Wrap application in React Error Boundary
- Catch rendering errors and display fallback UI
- Log errors for debugging

**Form Validation:**
- Client-side validation using Yup or Zod
- Display inline error messages
- Prevent submission of invalid data

### Backend Error Handling

**Standardized Error Response:**
```typescript
interface ErrorResponse {
  success: false;
  message: string;
  errors?: ValidationError[];
  code?: string;
}

interface ValidationError {
  field: string;
  message: string;
}
```

**Error Middleware:**
```typescript
// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  
  if (err instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors
    });
  }
  
  if (err instanceof UnauthorizedError) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized'
    });
  }
  
  // Default error
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});
```

**Error Types:**
- `ValidationError`: Invalid input data (400)
- `UnauthorizedError`: Missing or invalid JWT (401)
- `NotFoundError`: Resource not found (404)
- `ConflictError`: Duplicate resource (409)
- `InternalError`: Server errors (500)

## Testing Strategy

### Frontend Testing

**Unit Tests:**
- Test utility functions (currency formatting, date formatting, validation)
- Test custom hooks with React Testing Library
- Test API client functions with mocked responses

**Component Tests:**
- Test individual components in isolation
- Mock API calls and external dependencies
- Verify correct rendering and user interactions

**Integration Tests:**
- Test complete user flows (login → dashboard → create invoice)
- Use MSW (Mock Service Worker) for API mocking
- Verify state management and navigation

### Backend Testing

**Unit Tests:**
- Test service layer functions in isolation
- Mock database calls using Prisma mock
- Test business logic (calculations, predictions, credit scoring)

**Integration Tests:**
- Test API endpoints with test database
- Verify request/response formats
- Test authentication and authorization

**Database Tests:**
- Test Prisma queries and relationships
- Verify data integrity constraints
- Test migrations

### Testing Tools

- **Frontend**: Vitest, React Testing Library, MSW
- **Backend**: Jest, Supertest, Prisma mock
- **E2E**: Playwright (optional for demo)

## AI/ML Implementation Strategy

### OCR Service

**Mock Implementation (Phase 1):**
```typescript
// Simple mock that returns predefined values
export async function extractBillData(file: Buffer): Promise<OCRResult> {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    vendorName: "Sample Vendor",
    amount: 5000,
    gstAmount: 900,
    dateGuess: new Date().toISOString(),
    confidence: 0.85
  };
}
```

**Real Implementation (Phase 2):**
```typescript
// Using Tesseract.js
import Tesseract from 'tesseract.js';

export async function extractBillData(file: Buffer): Promise<OCRResult> {
  const { data: { text } } = await Tesseract.recognize(file, 'eng');
  
  // Parse text using regex patterns
  const vendorName = extractVendorName(text);
  const amount = extractAmount(text);
  const gstAmount = extractGSTAmount(text);
  
  return {
    vendorName,
    amount,
    gstAmount,
    dateGuess: extractDate(text),
    confidence: calculateConfidence(text)
  };
}
```

### Cashflow Prediction

**Simple Trend Analysis:**
```typescript
export function predictNextMonth(historicalData: MonthlyData[]): CashflowPrediction {
  if (historicalData.length < 3) {
    return {
      nextMonth: { revenue: 0, expenses: 0, netCashflow: 0 },
      confidence: 'low',
      disclaimer: 'Insufficient data for accurate prediction'
    };
  }
  
  // Calculate moving average
  const recentMonths = historicalData.slice(-3);
  const avgRevenue = average(recentMonths.map(m => m.revenue));
  const avgExpenses = average(recentMonths.map(m => m.expenses));
  
  // Calculate trend
  const revenueTrend = calculateTrend(recentMonths.map(m => m.revenue));
  const expenseTrend = calculateTrend(recentMonths.map(m => m.expenses));
  
  // Predict next month
  const predictedRevenue = avgRevenue + revenueTrend;
  const predictedExpenses = avgExpenses + expenseTrend;
  
  return {
    nextMonth: {
      revenue: predictedRevenue,
      expenses: predictedExpenses,
      netCashflow: predictedRevenue - predictedExpenses
    },
    confidence: historicalData.length >= 6 ? 'high' : 'medium',
    disclaimer: 'Prediction based on historical trends'
  };
}
```

### Credit Score Calculation

**Rule-Based Scoring:**
```typescript
export function calculateCreditScore(input: CreditInput): CreditScoreResult {
  let score = 50; // Base score
  
  // Factor 1: Cashflow stability (30 points)
  const avgCashflow = input.avgCashflow;
  if (avgCashflow > 50000) score += 30;
  else if (avgCashflow > 20000) score += 20;
  else if (avgCashflow > 0) score += 10;
  
  // Factor 2: Revenue growth (30 points)
  const revenueGrowth = calculateGrowthRate(input.monthlyRevenue);
  if (revenueGrowth > 0.1) score += 30;
  else if (revenueGrowth > 0) score += 15;
  
  // Factor 3: Expense management (20 points)
  const expenseRatio = average(input.monthlyExpenses) / average(input.monthlyRevenue);
  if (expenseRatio < 0.6) score += 20;
  else if (expenseRatio < 0.8) score += 10;
  
  // Factor 4: Consistency (20 points)
  if (input.revenueVariance < 0.2) score += 20;
  else if (input.revenueVariance < 0.4) score += 10;
  
  // Penalty for overdue invoices
  score -= input.overdueInvoices * 5;
  
  // Clamp score between 0 and 100
  score = Math.max(0, Math.min(100, score));
  
  return {
    score,
    label: score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low',
    factors: {
      cashflowStability: avgCashflow > 20000 ? 80 : 50,
      revenueGrowth: revenueGrowth > 0 ? 70 : 40,
      expenseManagement: expenseRatio < 0.7 ? 75 : 50
    },
    recommendations: generateRecommendations(score, input)
  };
}
```

## Security Considerations

### Authentication Flow

1. User submits credentials
2. Backend validates and hashes password with bcrypt
3. Generate JWT with 24-hour expiration
4. Return token to client
5. Client stores token in localStorage
6. Client includes token in Authorization header for all requests
7. Backend middleware validates token on protected routes

### Password Security

- Minimum 8 characters
- Hash with bcrypt (salt rounds: 10)
- Never log or expose passwords
- Implement rate limiting on login endpoint

### API Security

- CORS configuration for allowed origins
- Helmet.js for security headers
- Input validation and sanitization
- SQL injection prevention via Prisma parameterized queries
- File upload size limits (5MB for bill images)

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/msme_db"

# JWT
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRY="24h"

# Server
PORT=3000
NODE_ENV="development"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:5173"

# File Upload
MAX_FILE_SIZE="5242880" # 5MB in bytes
```

## Deployment Considerations

### Development Setup

```bash
# Install dependencies
npm install

# Setup database
npx prisma migrate dev
npx prisma db seed

# Run development servers
npm run dev:server  # Backend on :3000
npm run dev:client  # Frontend on :5173
```

### Production Build

```bash
# Build frontend
npm run build:client

# Build backend
npm run build:server

# Run migrations
npx prisma migrate deploy

# Start production server
npm start
```

### Demo Data Seeding

Create seed script with:
- 1 demo user (email: demo@msme.com, password: Demo@123)
- 10 sample invoices (last 6 months)
- 15 sample expenses (last 6 months)
- 5 sample customers
- Realistic amounts in INR (₹10,000 - ₹2,00,000 range)

## Performance Optimization

### Frontend

- Code splitting with React.lazy()
- Memoization with useMemo and useCallback
- Debounce search and filter inputs
- Lazy load charts and heavy components
- Optimize bundle size (target < 500KB gzipped)

### Backend

- Database indexing on frequently queried fields
- Connection pooling for database
- Caching dashboard summary (5-minute TTL)
- Pagination for invoice and expense lists
- Compress API responses with gzip

### Database

- Index on userId, invoiceDate, expenseDate
- Composite index on (userId, status) for invoices
- Use database-level aggregations for summaries
- Limit query results with LIMIT clause

## UI/UX Design Guidelines

### Color Scheme

- Primary: Blue (#1976d2) - Trust and professionalism
- Secondary: Green (#4caf50) - Growth and positive cashflow
- Warning: Orange (#ff9800) - Alerts and insights
- Error: Red (#f44336) - Errors and negative trends
- Background: Light gray (#f5f5f5)
- Text: Dark gray (#333333)

### Typography

- Headings: Roboto Bold
- Body: Roboto Regular
- Numbers/Currency: Roboto Mono (for alignment)

### Responsive Breakpoints

- Mobile: < 600px
- Tablet: 600px - 960px
- Desktop: > 960px

### Key UI Patterns

- **Dashboard Cards**: Elevated cards with icon, title, value, and trend indicator
- **Tables**: Sortable columns, pagination, row actions
- **Forms**: Clear labels, inline validation, helpful error messages
- **Charts**: Tooltips on hover, legend, axis labels
- **Navigation**: Sidebar on desktop, bottom nav on mobile

## Future Enhancement Paths

### Phase 2 Features

- Multi-user support (staff roles)
- Real-time notifications
- Invoice payment tracking
- Recurring invoices
- Expense categories customization
- Bank account integration
- UPI payment links

### Phase 3 Features

- Mobile app (React Native)
- Advanced ML models for prediction
- Automated GST filing
- Integration with accounting software
- Multi-currency support
- Inventory management
- Purchase orders

### Scalability Improvements

- Microservices architecture
- Redis caching layer
- Message queue for async tasks
- CDN for static assets
- Load balancing
- Database replication
