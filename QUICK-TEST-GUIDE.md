# 🚀 Quick Test Guide - MSME Digital Backbone

## ✅ Your Application is Running!

**Frontend**: http://localhost:5173  
**Backend API**: http://localhost:3000

---

## 🔐 Login Credentials

```
Email: demo@msme.com
Password: Demo@123
```

---

## 🧪 Test the Website

### Step 1: Open the Website
1. Open your browser
2. Go to: **http://localhost:5173**
3. You'll see the login page

### Step 2: Login
1. Click "Login here" or go directly to login
2. Enter:
   - Email: `demo@msme.com`
   - Password: `Demo@123`
3. Click "Login"
4. You'll be redirected to the Dashboard

### Step 3: Explore the Dashboard
The dashboard now shows:
- ✅ Current month metrics (Revenue, Expenses, Cashflow)
- ✅ 6-month trend chart
- ✅ Next month predictions
- ✅ Financial insights

---

## 🧪 Test New Backend Features (via API)

Open a new terminal and run these commands:

### 1. Get Authentication Token
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@msme.com","password":"Demo@123"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Token: $TOKEN"
```

### 2. Test AI Insights
```bash
curl -s http://localhost:3000/api/insights/ai \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: AI-powered insights about your business (cost leaks, revenue trends, opportunities)

### 3. Test Credit Underwriting
```bash
curl -s http://localhost:3000/api/credit/underwrite \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: Credit score, credit limit, interest rate, approval decision

### 4. Test Compliance Score
```bash
curl -s http://localhost:3000/api/compliance/score \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: Compliance score with breakdown (invoice timeliness, GST compliance, etc.)

### 5. Test Working Capital Prediction
```bash
curl -s http://localhost:3000/api/working-capital/prediction \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: Advanced working capital predictions with seasonal patterns

### 6. Test Invoice Factoring
```bash
# Get eligible invoices
curl -s http://localhost:3000/api/factoring/eligible \
  -H "Authorization: Bearer $TOKEN" | jq

# Get factoring options for first invoice
INVOICE_ID=$(curl -s http://localhost:3000/api/factoring/eligible \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id')

curl -s http://localhost:3000/api/factoring/options/$INVOICE_ID \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: Factoring options with discount rates and disbursement amounts

### 7. Test UPI Payment Simulation
```bash
curl -s -X POST http://localhost:3000/api/payments/simulate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 10000,
    "description": "Test payment"
  }' | jq
```

**Expected**: UPI transaction record

### 8. Test Automated Ledger
```bash
# Auto-generate ledger entries
curl -s -X POST http://localhost:3000/api/ledger/auto-generate \
  -H "Authorization: Bearer $TOKEN" | jq

# View ledger
curl -s http://localhost:3000/api/ledger \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: Double-entry bookkeeping ledger

### 9. Test GST Filing Preview
```bash
curl -s "http://localhost:3000/api/gst-filing/filing-preview?from=2024-01-01&to=2024-11-30" \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: GSTR-1 and GSTR-3B preview with validation flags

### 10. Download MSME Health Report
```bash
curl -s http://localhost:3000/api/reports/msme-health \
  -H "Authorization: Bearer $TOKEN" \
  --output msme-health-report.pdf

echo "Report downloaded as msme-health-report.pdf"
open msme-health-report.pdf  # macOS
```

**Expected**: Comprehensive PDF report with all metrics

---

## 🎯 All-in-One Test Script

Save this as `test-all-features.sh`:

```bash
#!/bin/bash

echo "🧪 Testing MSME Digital Backbone Features"
echo "=========================================="
echo ""

# Get token
echo "1. Getting authentication token..."
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@msme.com","password":"Demo@123"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Failed to get token"
  exit 1
fi
echo "✅ Token obtained"
echo ""

# Test each feature
echo "2. Testing AI Insights..."
curl -s http://localhost:3000/api/insights/ai \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].title' 2>/dev/null
echo ""

echo "3. Testing Credit Underwriting..."
curl -s http://localhost:3000/api/credit/underwrite \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data | "Score: \(.creditScore), Limit: ₹\(.creditLimit), Rate: \(.interestRate)%"' 2>/dev/null
echo ""

echo "4. Testing Compliance Score..."
curl -s http://localhost:3000/api/compliance/score \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data | "Overall: \(.overallScore)/100"' 2>/dev/null
echo ""

echo "5. Testing Working Capital..."
curl -s http://localhost:3000/api/working-capital/prediction \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data | "Current: ₹\(.currentWorkingCapital), Next Month: ₹\(.predictedWorkingCapital.nextMonth)"' 2>/dev/null
echo ""

echo "6. Testing Factoring..."
curl -s http://localhost:3000/api/factoring/eligible \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data | length | "Eligible invoices: \(.)"' 2>/dev/null
echo ""

echo "7. Testing Payments..."
curl -s http://localhost:3000/api/payments/qr-code \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data.upiId' 2>/dev/null
echo ""

echo "8. Generating ledger..."
curl -s -X POST http://localhost:3000/api/ledger/auto-generate \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data.message' 2>/dev/null
echo ""

echo "9. Testing GST Filing..."
curl -s "http://localhost:3000/api/gst-filing/filing-preview?from=2024-11-01&to=2024-11-30" \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data | "Ready to file: \(.readyToFile)"' 2>/dev/null
echo ""

echo "10. Downloading Health Report..."
curl -s http://localhost:3000/api/reports/msme-health \
  -H "Authorization: Bearer $TOKEN" \
  --output msme-health-report.pdf
echo "✅ Report saved as msme-health-report.pdf"
echo ""

echo "=========================================="
echo "✅ All tests complete!"
echo ""
echo "📊 Open the website: http://localhost:5173"
echo "📄 View the health report: msme-health-report.pdf"
```

Make it executable and run:
```bash
chmod +x test-all-features.sh
./test-all-features.sh
```

---

## 📊 What You Should See

### In the Browser (http://localhost:5173):
1. **Login Page** - Clean Material-UI design
2. **Dashboard** - Metrics, charts, predictions, insights
3. **Sidebar Navigation** - Dashboard, Invoices, Expenses, GST, Credit
4. **Responsive Design** - Works on mobile and desktop

### Via API:
1. **AI Insights** - Real business insights from your data
2. **Credit Underwriting** - Actual credit assessment
3. **Compliance Score** - Real compliance metrics
4. **Working Capital** - Advanced predictions
5. **Factoring Options** - Real calculations
6. **UPI Payments** - Transaction simulation
7. **Ledger** - Double-entry bookkeeping
8. **GST Filing** - GSTR preview with validation
9. **Health Report** - Professional PDF

---

## 🐛 Troubleshooting

### If website doesn't load:
```bash
# Check if servers are running
curl http://localhost:3000/health
curl http://localhost:5173
```

### If you get "Unauthorized" errors:
- Token might have expired (24 hours)
- Get a new token using the login command

### If you see database errors:
```bash
cd server
npx prisma migrate dev
npm run db:seed
cd ..
```

---

## 🎉 Success Checklist

- [ ] Website loads at http://localhost:5173
- [ ] Can login with demo credentials
- [ ] Dashboard shows metrics and charts
- [ ] AI Insights API returns data
- [ ] Credit underwriting works
- [ ] Compliance score calculated
- [ ] Health report PDF downloads

---

## 📚 Next Steps

1. **Explore the Dashboard** - See real data and predictions
2. **Test All APIs** - Run the test script
3. **Download Health Report** - See comprehensive PDF
4. **Review API Reference** - Check API-REFERENCE.md
5. **Read Upgrade Guide** - Check UPGRADE-COMPLETE.md

---

**Status**: 🟢 All Systems Operational

**Your MSME Digital Backbone is ready!** 🚀
