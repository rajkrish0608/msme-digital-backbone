# 📚 Quick Reference Guide

## All 10 Features at a Glance

### 1. 📈 Dashboard
**Purpose:** Business overview
**Key Metrics:** Revenue, Expenses, Cashflow, Working Capital, AI Insights
**Use When:** Daily check-in, decision making

### 2. 📄 Invoices  
**Purpose:** Bill customers
**Actions:** Create, Edit, Delete, Track
**Use When:** Selling products/services

### 3. 💰 Expenses
**Purpose:** Track spending
**Actions:** Add, Edit, Delete, Categorize
**Use When:** Any business expense

### 4. 📊 GST Overview
**Purpose:** GST summary
**Shows:** Sales, Purchases, Net GST
**Use When:** Checking GST liability

### 5. 💳 Credit Health
**Purpose:** Credit score
**Shows:** Score (0-900), Rating, Recommendations
**Use When:** Planning loans, checking health

### 6. 🏦 Factoring
**Purpose:** Get instant cash
**Process:** Select invoice → Apply → Get 80-90%
**Use When:** Cash flow problems

### 7. ✅ Compliance
**Purpose:** Stay compliant
**Shows:** Score (0-100), Breakdown, Tips
**Use When:** Checking compliance status

### 8. 📝 GST Filing
**Purpose:** File GST returns
**Process:** Preview → Validate → File
**Use When:** Monthly/Quarterly GST filing

### 9. 📖 Ledger
**Purpose:** Bookkeeping
**Shows:** Entries, Trial Balance
**Use When:** Checking accounts, audits

### 10. 💸 Payments
**Purpose:** Make payments
**Process:** Enter amount → UPI ID → Send
**Use When:** Paying vendors

---

## Common Tasks

### Daily:
- ✅ Check Dashboard
- ✅ Add Expenses
- ✅ Create Invoices

### Weekly:
- ✅ Review Invoices
- ✅ Check Compliance
- ✅ Review Payments

### Monthly:
- ✅ File GST
- ✅ Check Credit Score
- ✅ Review Ledger

### As Needed:
- ✅ Apply for Factoring
- ✅ Make Payments

---

## Quick Numbers

**Credit Score:**
- 750-900: Excellent
- 650-749: Good
- 550-649: Fair
- Below 550: Poor

**Compliance Score:**
- 80-100: Excellent
- 60-79: Good
- 40-59: Fair
- Below 40: Needs Work

**Factoring:**
- Typical Advance: 80-90%
- Typical Fee: 2-5%
- Time to Cash: Immediate

**Working Capital:**
- Current Ratio > 1.5: Good
- Quick Ratio > 1.0: Good
- Cash Cycle < 30 days: Good

---

## API Endpoints

### Authentication:
- POST `/api/auth/register`
- POST `/api/auth/login`

### Invoices:
- GET `/api/invoices`
- POST `/api/invoices`
- PUT `/api/invoices/:id`
- DELETE `/api/invoices/:id`

### Expenses:
- GET `/api/expenses`
- POST `/api/expenses`
- PUT `/api/expenses/:id`
- DELETE `/api/expenses/:id`

### GST:
- GET `/api/gst/overview`
- GET `/api/gst-filing/preview`
- POST `/api/gst-filing/file`

### Credit:
- GET `/api/credit/health`
- POST `/api/credit/underwrite`

### Factoring:
- GET `/api/factoring/applications`
- POST `/api/factoring/apply`

### Compliance:
- GET `/api/compliance/score`
- GET `/api/compliance/history`

### Ledger:
- GET `/api/ledger/entries`
- GET `/api/ledger/trial-balance`

### Payments:
- POST `/api/payments/simulate`
- GET `/api/payments/history`

### Insights:
- GET `/api/insights/ai`

### Working Capital:
- GET `/api/working-capital/metrics`

---

## Keyboard Shortcuts

**Navigation:**
- Dashboard: Click sidebar
- Any Page: Click menu item

**Actions:**
- Create Invoice: Click "Create Invoice"
- Add Expense: Click "Add Expense"
- New Payment: Click "New Payment"

---

## Troubleshooting

**Problem:** Page shows "No data"
**Solution:** Add invoices and expenses first

**Problem:** Credit score is 0
**Solution:** Build transaction history (3+ months)

**Problem:** GST shows 0
**Solution:** Create invoices and expenses with amounts

**Problem:** Factoring shows no invoices
**Solution:** Create invoices with "Pending" status

**Problem:** Ledger is empty
**Solution:** Create transactions (invoices/expenses/payments)

---

## Support

**Documentation:**
- COMPLETE-FEATURE-SUMMARY.md - Full details
- ALL-10-PAGES-COMPLETE.md - Implementation guide
- API-REFERENCE.md - API documentation

**Quick Help:**
- Check browser console (F12) for errors
- Refresh page (Cmd/Ctrl + R)
- Clear cache if needed

---

**Need more details? Read COMPLETE-FEATURE-SUMMARY.md**
