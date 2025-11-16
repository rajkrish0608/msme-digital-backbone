# 🚀 Getting Started with MSME Digital Backbone

## Quick Start (5 Minutes)

### Option 1: Automated Start (Recommended)
```bash
# Make the script executable (first time only)
chmod +x start-app.sh

# Start both servers
./start-app.sh
```

This will:
- Install dependencies if needed
- Create .env file if missing
- Start backend on http://localhost:3000
- Start frontend on http://localhost:5173

### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd server
npm install
npm run dev

# Terminal 2 - Frontend
cd client
npm install
npm run dev
```

---

## First Time Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd MSME
```

### 2. Install Dependencies
```bash
# Install all dependencies
npm install

# Or install separately
cd server && npm install
cd ../client && npm install
```

### 3. Setup Database

#### Option A: SQLite (Easiest - for development)
```bash
cd server
# Already configured in .env
npm run db:push
```

#### Option B: PostgreSQL (Production)
```bash
# Install PostgreSQL
# macOS: brew install postgresql
# Ubuntu: sudo apt-get install postgresql

# Create database
createdb msme_db

# Update server/.env
DATABASE_URL="postgresql://user:password@localhost:5432/msme_db"

# Run migrations
cd server
npm run db:push
```

### 4. Start the Application
```bash
# Use the quick start script
./start-app.sh

# Or start manually (see Option 2 above)
```

### 5. Open in Browser
Navigate to: http://localhost:5173

---

## Your First Session

### Step 1: Register an Account
1. Click "Register" on the login page
2. Fill in:
   - Email: `test@example.com`
   - Password: `password123`
   - Business Name: `Test Business`
3. Click "Register"

### Step 2: Explore the Dashboard
You'll see:
- Revenue, Expenses, Net Cashflow cards
- Cashflow chart
- Prediction card
- **NEW:** Working Capital metrics
- **NEW:** AI-Powered insights

### Step 3: Create Sample Data

#### Create an Invoice
1. Click "Invoices" in sidebar
2. Click "Create Invoice"
3. Fill in details:
   - Invoice Number: `INV-001`
   - Amount: `100000`
   - Due Date: Select a future date
   - Customer: `Customer Name`
4. Click "Save"

#### Add an Expense
1. Click "Expenses" in sidebar
2. Click "Add Expense"
3. Fill in details:
   - Description: `Office Rent`
   - Amount: `25000`
   - Category: `Rent`
   - Date: Select date
4. Click "Save"

### Step 4: Try New Features

#### 1. Invoice Factoring
1. Click "Factoring" in sidebar
2. See your pending invoice (INV-001)
3. Click "Apply"
4. Enter amount: `85000` (85% of invoice)
5. Click "Submit Application"
6. See application status in "Your Applications"

#### 2. Check Compliance
1. Click "Compliance" in sidebar
2. View your overall compliance score
3. See breakdown by category
4. Read recommendations

#### 3. GST Filing
1. Click "GST Filing" in sidebar
2. Preview auto-calculated GST return
3. Click "Validate Return"
4. Click "Preview & File" to submit

#### 4. View Ledger
1. Click "Ledger" in sidebar
2. Switch between "Ledger Entries" and "Trial Balance"
3. See automated bookkeeping entries

#### 5. Make a Payment
1. Click "Payments" in sidebar
2. Click "New Payment"
3. Enter:
   - Amount: `5000`
   - UPI ID: `vendor@upi`
4. Click "Initiate Payment"
5. See payment in history

---

## Understanding the Interface

### Sidebar Navigation (10 Items)

```
┌─────────────────────┐
│ 📊 Dashboard        │ ← Overview with AI insights
│ 📄 Invoices         │ ← Manage invoices
│ 💰 Expenses         │ ← Track expenses
│ 📈 GST Overview     │ ← GST summary
│ 💳 Credit Health    │ ← Credit score
│ 🏦 Factoring        │ ← Get instant cash
│ ✅ Compliance       │ ← Monitor compliance
│ 📝 GST Filing       │ ← File GST returns
│ 📖 Ledger           │ ← View bookkeeping
│ 💸 Payments         │ ← Make payments
└─────────────────────┘
```

### Dashboard Sections

1. **Metric Cards** (Top)
   - Revenue this month
   - Expenses this month
   - Net cashflow

2. **Cashflow Chart** (Middle)
   - 6-month trend visualization

3. **Working Capital** (New!)
   - Current Ratio
   - Quick Ratio
   - Working Capital
   - Cash Conversion Cycle

4. **AI Insights** (New!)
   - Business summary
   - Recommendations
   - Risk factors
   - Opportunities

5. **Financial Insights** (Bottom)
   - Traditional insights

---

## Common Tasks

### Task 1: Apply for Invoice Factoring
**Goal:** Get immediate cash for a pending invoice

1. Create an invoice (if you haven't)
2. Go to Factoring page
3. Click "Apply" on the invoice
4. Enter requested amount (typically 80-90% of invoice value)
5. Submit application
6. Track status

**Result:** Get cash now instead of waiting for payment

---

### Task 2: Monitor Compliance
**Goal:** Ensure your business stays compliant

1. Go to Compliance page
2. Check overall score (aim for 80+)
3. Review breakdown:
   - GST Compliance
   - Invoice Compliance
   - Expense Compliance
4. Read and follow recommendations
5. Check back regularly

**Result:** Avoid penalties and stay compliant

---

### Task 3: File GST Return
**Goal:** File GST return quickly and accurately

1. Go to GST Filing page
2. Review auto-calculated values:
   - Sales and Output GST
   - Purchases and Input GST
   - Net GST Payable
3. Click "Validate Return" to check for errors
4. Click "Preview & File" to submit
5. Confirm filing

**Result:** GST filed in minutes, not hours

---

### Task 4: Review Business Health
**Goal:** Get AI-powered insights about your business

1. Go to Dashboard
2. Scroll to "AI-Powered Insights" section
3. Read the summary
4. Review:
   - ✅ Recommendations (things to do)
   - ⚠️ Risk Factors (things to watch)
   - 💡 Opportunities (things to explore)
5. Take action on recommendations

**Result:** Make data-driven business decisions

---

## Troubleshooting

### Backend Won't Start
```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill the process if needed
kill -9 <PID>

# Restart backend
cd server && npm run dev
```

### Frontend Won't Start
```bash
# Check if port 5173 is in use
lsof -i :5173

# Kill the process if needed
kill -9 <PID>

# Restart frontend
cd client && npm run dev
```

### Database Errors
```bash
# Reset database
cd server
rm -f prisma/dev.db  # If using SQLite
npm run db:push
```

### "Token expired" Error
```bash
# Clear browser localStorage
# In browser console:
localStorage.clear()

# Then login again
```

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Or for specific workspace
cd server
rm -rf node_modules package-lock.json
npm install
```

---

## Environment Variables

### Backend (.env)
```env
# Database
DATABASE_URL="file:./dev.db"  # SQLite
# or
DATABASE_URL="postgresql://user:password@localhost:5432/msme_db"  # PostgreSQL

# JWT
JWT_SECRET="your-secret-key-change-in-production"

# Server
PORT=3000
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
```

---

## Testing the API

### Using curl
```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","businessName":"Test Business"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get dashboard (replace TOKEN)
curl http://localhost:3000/api/dashboard/summary \
  -H "Authorization: Bearer TOKEN"
```

### Using the Test Script
```bash
# Run all feature tests
./test-all-features.sh
```

---

## Next Steps

### Learn More
- Read `WHATS-NEW.md` for detailed feature guide
- Check `API-REFERENCE.md` for API documentation
- Review `BEFORE-AFTER-COMPARISON.md` to see what changed

### Customize
- Update branding in `client/src/styles/theme.ts`
- Modify business logic in `server/src/services/`
- Add new features following existing patterns

### Deploy
- Read `DEPLOYMENT-READY.md` for deployment guide
- Set up production database
- Configure environment variables
- Build and deploy

---

## Quick Reference

### Useful Commands
```bash
# Start everything
./start-app.sh

# Backend only
cd server && npm run dev

# Frontend only
cd client && npm run dev

# Build frontend
cd client && npm run build

# Database migrations
cd server && npm run db:push

# Run tests
./test-all-features.sh

# Check TypeScript
cd client && npm run build
```

### Important URLs
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- API Docs: See API-REFERENCE.md

### Default Credentials
After registration, use your own credentials.
No default accounts exist.

---

## Getting Help

### Documentation
1. `README.md` - Project overview
2. `GETTING-STARTED.md` - This file
3. `WHATS-NEW.md` - Feature guide
4. `API-REFERENCE.md` - API docs
5. `DEPLOYMENT-READY.md` - Deployment guide

### Common Issues
- Check browser console for frontend errors
- Check terminal for backend errors
- Verify database connection
- Ensure ports 3000 and 5173 are free

### Debug Mode
```bash
# Backend with debug logs
cd server
DEBUG=* npm run dev

# Frontend with verbose output
cd client
npm run dev -- --debug
```

---

## Success Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can register a new account
- [ ] Can login successfully
- [ ] Dashboard loads with data
- [ ] Can create an invoice
- [ ] Can add an expense
- [ ] Can see all 10 menu items
- [ ] Can access new features
- [ ] AI insights appear on dashboard

**If all checked, you're ready to go! 🎉**

---

## What's Next?

1. **Explore Features**: Try all 10 features
2. **Add Real Data**: Create actual invoices and expenses
3. **Monitor Compliance**: Keep your score above 80
4. **Use AI Insights**: Follow recommendations
5. **Apply for Factoring**: Get cash for pending invoices
6. **File GST**: Use the assistant for easy filing

**Happy building! 🚀**
