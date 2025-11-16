# Testing Guide - MSME Digital Backbone

## Quick Start (Without PostgreSQL)

Since you don't have PostgreSQL installed, we'll use SQLite for quick testing.

### Step 1: Setup SQLite Database

```bash
# Copy SQLite configuration
cp server/.env.sqlite server/.env
cp server/prisma/schema-sqlite.prisma server/prisma/schema.prisma

# Install dependencies
npm install

# Generate Prisma client
cd server
npm run db:generate

# Create database and run migrations
npx prisma migrate dev --name init

# Seed database
npm run db:seed

cd ..
```

### Step 2: Start the Application

```bash
# Start both frontend and backend
npm run dev
```

This will start:
- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

### Step 3: Test the Application

1. Open browser: http://localhost:5173
2. Click "Register here" or use demo credentials:
   - Email: `demo@msme.com`
   - Password: `Demo@123`

## Manual Testing Steps

### 1. Test Authentication

**Register New User:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "My Test Business",
    "email": "test@example.com",
    "password": "Test@1234",
    "gstNumber": "29ABCDE1234F1Z5"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@msme.com",
    "password": "Demo@123"
  }'
```

Save the token from the response!

### 2. Test Dashboard

```bash
# Replace YOUR_TOKEN with the token from login
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected response:
- Current month metrics (revenue, expenses, cashflow)
- 6-month chart data
- Cashflow prediction
- Financial insights

### 3. Test Invoices

**List Invoices:**
```bash
curl http://localhost:3000/api/invoices \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Get Invoice Details:**
```bash
curl http://localhost:3000/api/invoices/INVOICE_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Download Invoice PDF:**
```bash
curl http://localhost:3000/api/invoices/INVOICE_ID/pdf \
  -H "Authorization: Bearer YOUR_TOKEN" \
  --output invoice.pdf
```

**Create New Invoice:**
```bash
curl -X POST http://localhost:3000/api/invoices \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "CUSTOMER_ID",
    "invoiceDate": "2024-11-16",
    "lineItems": [
      {
        "description": "Consulting Services",
        "quantity": 10,
        "rate": 5000,
        "gstPercent": 18
      }
    ]
  }'
```

### 4. Test Expenses

**List Expenses:**
```bash
curl http://localhost:3000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Create Expense:**
```bash
curl -X POST http://localhost:3000/api/expenses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vendorName": "Office Supplies Store",
    "category": "OTHER",
    "amount": 5000,
    "gstAmount": 900,
    "gstApplicable": true,
    "expenseDate": "2024-11-16",
    "description": "Office supplies purchase"
  }'
```

**Get Expense Summary:**
```bash
curl http://localhost:3000/api/expenses/summary \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Test OCR Upload (Mock):**
```bash
curl -X POST http://localhost:3000/api/expenses/ocr-upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "bill=@/path/to/your/image.jpg"
```

### 5. Test GST

**Get GST Summary:**
```bash
curl "http://localhost:3000/api/gst/summary?from=2024-01-01&to=2024-11-30" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Current Month GST:**
```bash
curl http://localhost:3000/api/gst/summary/current-month \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Export GST Data (CSV):**
```bash
curl "http://localhost:3000/api/gst/export?from=2024-01-01&to=2024-11-30&format=csv" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  --output gst-summary.csv
```

**Export GST Data (JSON):**
```bash
curl "http://localhost:3000/api/gst/export?from=2024-01-01&to=2024-11-30&format=json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  --output gst-summary.json
```

### 6. Test Credit Score

```bash
curl http://localhost:3000/api/credit/score \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected response:
- Credit score (0-100)
- Label (Low/Medium/High)
- Factor breakdown
- Recommendations

## Frontend Testing

### 1. Login Page
- Navigate to http://localhost:5173/login
- Try invalid credentials (should show error)
- Login with demo credentials
- Should redirect to dashboard

### 2. Register Page
- Navigate to http://localhost:5173/register
- Fill in all fields
- Submit (should create account and redirect)

### 3. Dashboard
- Should show current month metrics
- Should display 6-month chart (placeholder)
- Should show prediction card (placeholder)
- Should display insights (placeholder)

### 4. Navigation
- Click on sidebar menu items
- Should navigate to different pages
- All pages should be protected (redirect to login if not authenticated)

### 5. Logout
- Click on user icon in navbar
- Click "Logout"
- Should redirect to login page
- Should clear token from localStorage

## Troubleshooting

### Port Already in Use

If you get "port already in use" error:

```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Find and kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

### Database Issues

If you have database errors:

```bash
cd server

# Reset database
rm -f prisma/dev.db
npx prisma migrate dev --name init
npm run db:seed

cd ..
```

### Module Not Found

```bash
# Clean install
rm -rf node_modules client/node_modules server/node_modules
npm install
```

### Prisma Client Issues

```bash
cd server
npm run db:generate
cd ..
```

## Expected Test Results

### ✅ Backend Health Check
```bash
curl http://localhost:3000/health
```
Response: `{"status":"ok","message":"MSME Digital Backbone API is running"}`

### ✅ Demo User Login
- Email: demo@msme.com
- Password: Demo@123
- Should return JWT token and user data

### ✅ Dashboard Data
- Should return current month metrics
- Should include 6 months of historical data
- Should include cashflow prediction
- Should include 3-5 insights

### ✅ Invoice PDF Generation
- Should generate PDF with GST format
- Should include business and customer details
- Should show line items with calculations
- Should display CGST, SGST, IGST

### ✅ OCR Mock
- Should return mock extracted data
- Should include vendor name, amount, GST amount
- Should have confidence score

### ✅ Credit Score
- Should return score between 0-100
- Should include factor breakdown
- Should provide recommendations

## Performance Benchmarks

- API response time: < 200ms for most endpoints
- PDF generation: < 3 seconds
- OCR processing (mock): ~1 second
- Dashboard load: < 500ms

## Next Steps

Once basic testing is complete:
1. Implement remaining frontend UI components
2. Add real OCR integration
3. Enhance error handling
4. Add loading states
5. Implement form validations
6. Add success notifications
7. Create comprehensive test suite

---

Happy Testing! 🚀
