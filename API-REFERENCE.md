# MSME Digital Backbone - Complete API Reference

## 🔐 Authentication

All endpoints (except `/auth/register` and `/auth/login`) require JWT authentication.

**Header**: `Authorization: Bearer YOUR_JWT_TOKEN`

---

## 📊 NEW ENDPOINTS

### 1. Credit & Underwriting

#### Get Credit Score
```
GET /api/credit/score
```
Returns basic credit score (0-100) with factors.

#### Perform Underwriting
```
GET /api/credit/underwrite
```
Returns comprehensive underwriting assessment:
- Credit score
- Credit limit
- Interest rate
- Factor breakdown (cashflow, payment delays, stability, volatility, sector risk)
- Approval decision
- Recommendations

**Response Example**:
```json
{
  "creditScore": 75,
  "creditLimit": 150000,
  "interestRate": 14,
  "factors": {
    "cashflowScore": 85,
    "paymentDelayScore": 90,
    "revenueStabilityScore": 70,
    "expenseVolatilityScore": 75,
    "sectorRiskScore": 70
  },
  "approved": true,
  "recommendation": "Strong credit profile. Approved with favorable terms."
}
```

---

### 2. Invoice Factoring

#### Get Eligible Invoices
```
GET /api/factoring/eligible
```
Returns list of unpaid/partially paid invoices eligible for factoring.

#### Get Factoring Options
```
GET /api/factoring/options/:invoiceId
```
Calculate factoring terms for a specific invoice.

**Response Example**:
```json
{
  "invoiceId": "abc123",
  "invoiceNumber": "INV-2024-1001",
  "invoiceAmount": 100000,
  "eligibleAmount": 80000,
  "discountRate": 2.5,
  "disbursementAmount": 78000,
  "estimatedDisbursementDays": 2
}
```

#### Apply for Factoring
```
POST /api/factoring/apply
Content-Type: application/json

{
  "invoiceId": "abc123",
  "requestedAmount": 75000
}
```

#### Get Factoring Requests
```
GET /api/factoring/requests
```
View all factoring applications and their status.

---

### 3. Compliance

#### Get Compliance Score
```
GET /api/compliance/score
```
Returns current month compliance score (0-100).

**Response Example**:
```json
{
  "month": "November",
  "year": 2024,
  "invoiceTimeliness": 85,
  "gstCompliance": 90,
  "filingPunctuality": 100,
  "invoiceAccuracy": 95,
  "overallScore": 91,
  "issues": ["No major compliance issues detected"],
  "recommendations": [
    "Maintain current compliance standards",
    "Continue monitoring monthly compliance metrics"
  ]
}
```

#### Get Compliance History
```
GET /api/compliance/history?months=6
```
Returns historical compliance scores.

---

### 4. UPI Payments

#### Simulate UPI Payment
```
POST /api/payments/simulate
Content-Type: application/json

{
  "amount": 10000,
  "upiId": "customer@upi",
  "invoiceId": "abc123",
  "description": "Payment for services"
}
```

#### Get Payment History
```
GET /api/payments/history?from=2024-01-01&to=2024-12-31
```

#### Generate UPI QR Code
```
GET /api/payments/qr-code
```
Returns UPI QR code data for business.

**Response Example**:
```json
{
  "qrData": "upi://pay?pa=business@upi&pn=Demo%20Enterprises&cu=INR",
  "upiId": "business@upi",
  "merchantName": "Demo Enterprises Pvt Ltd"
}
```

#### Get Payment Analytics
```
GET /api/payments/analytics
```
Returns last 30 days payment statistics.

---

### 5. Automated Bookkeeping

#### Get Ledger
```
GET /api/ledger?from=2024-01-01&to=2024-12-31
```
Returns ledger entries with debits, credits, and balance.

#### Get Trial Balance
```
GET /api/ledger/trial-balance
```
Returns trial balance for all accounts.

**Response Example**:
```json
{
  "accounts": [
    {
      "account": "Accounts Receivable",
      "debits": 500000,
      "credits": 300000,
      "balance": 200000
    },
    {
      "account": "Sales Revenue",
      "debits": 0,
      "credits": 500000,
      "balance": -500000
    }
  ],
  "totalDebits": 500000,
  "totalCredits": 500000,
  "balanced": true
}
```

#### Auto-Generate Ledger Entries
```
POST /api/ledger/auto-generate
```
Automatically creates ledger entries for all invoices and expenses.

---

### 6. AI Insights

#### Get AI-Powered Insights
```
GET /api/insights/ai
```
Returns AI-generated business insights.

**Response Example**:
```json
[
  {
    "type": "alert",
    "category": "Cost Management",
    "title": "RENT expenses increased by 100%",
    "message": "Your rent expenses have increased significantly...",
    "impact": "high",
    "actionable": true,
    "suggestedActions": [
      "Review recent rent transactions",
      "Identify unnecessary or duplicate expenses"
    ]
  },
  {
    "type": "opportunity",
    "category": "Growth",
    "title": "Strong profit margins detected",
    "message": "Your profit margin is 35.9%...",
    "impact": "medium",
    "actionable": true,
    "suggestedActions": [
      "Invest in marketing and sales",
      "Expand product/service offerings"
    ]
  }
]
```

---

### 7. Working Capital Prediction

#### Get Working Capital Prediction
```
GET /api/working-capital/prediction
```
Returns advanced working capital predictions.

**Response Example**:
```json
{
  "currentWorkingCapital": 50000,
  "predictedWorkingCapital": {
    "nextMonth": 48000,
    "next3Months": 136800,
    "next6Months": 259200
  },
  "factors": {
    "seasonalPattern": "Stable pattern",
    "paymentDelayImpact": 5.2,
    "expenseSpikeRisk": 25.3
  },
  "recommendations": [
    "Working capital is stable",
    "Continue monitoring monthly trends"
  ],
  "confidence": "high"
}
```

---

### 8. GST Filing Assistant

#### Get Filing Preview
```
GET /api/gst-filing/filing-preview?from=2024-11-01&to=2024-11-30
```
Returns GSTR-1 and GSTR-3B preview with validation.

**Response Example**:
```json
{
  "period": {
    "from": "2024-11-01",
    "to": "2024-11-30"
  },
  "gstr1": {
    "b2bInvoices": [...],
    "b2cInvoices": [...],
    "totalTaxableValue": 500000,
    "totalTax": 90000
  },
  "gstr3b": {
    "outwardSupplies": 500000,
    "inwardSupplies": 200000,
    "inputTaxCredit": 36000,
    "netTaxPayable": 54000,
    "interestPayable": 0
  },
  "validationFlags": [
    {
      "type": "info",
      "message": "All validations passed. Ready to file GST returns."
    }
  ],
  "readyToFile": true
}
```

#### Get Filing History
```
GET /api/gst-filing/filing-history
```
Returns last 6 months filing status.

---

### 9. MSME Health Report

#### Download Health Report PDF
```
GET /api/reports/msme-health
```
Downloads comprehensive PDF report with:
- Credit score
- Compliance score
- GST summary
- Cashflow predictions
- AI insights
- Recommendations

**Response**: PDF file download

---

## 📋 EXISTING ENDPOINTS (Still Available)

### Dashboard
- `GET /api/dashboard/summary` - Dashboard metrics, charts, predictions, insights

### Invoices
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice
- `GET /api/invoices/:id/pdf` - Download invoice PDF

### Expenses
- `GET /api/expenses` - List expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/summary` - Expense summary
- `POST /api/expenses/ocr-upload` - Upload bill for OCR

### GST
- `GET /api/gst/summary?from=DATE&to=DATE` - GST summary
- `GET /api/gst/summary/current-month` - Current month GST
- `GET /api/gst/summary/current-quarter` - Current quarter GST
- `GET /api/gst/export?from=DATE&to=DATE&format=csv|json` - Export GST data

---

## 🧪 Quick Test Script

```bash
# Login and get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@msme.com","password":"Demo@123"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# Test new endpoints
echo "Testing Underwriting..."
curl -s http://localhost:3000/api/credit/underwrite \
  -H "Authorization: Bearer $TOKEN" | jq

echo "Testing AI Insights..."
curl -s http://localhost:3000/api/insights/ai \
  -H "Authorization: Bearer $TOKEN" | jq

echo "Testing Compliance..."
curl -s http://localhost:3000/api/compliance/score \
  -H "Authorization: Bearer $TOKEN" | jq

echo "Testing Working Capital..."
curl -s http://localhost:3000/api/working-capital/prediction \
  -H "Authorization: Bearer $TOKEN" | jq

echo "Downloading Health Report..."
curl -s http://localhost:3000/api/reports/msme-health \
  -H "Authorization: Bearer $TOKEN" \
  --output health-report.pdf

echo "Done! Check health-report.pdf"
```

---

## 📊 Response Format

All API responses follow this format:

**Success**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

**Error**:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error"
    }
  ],
  "code": "ERROR_CODE"
}
```

---

## 🔒 Security

- All endpoints require JWT authentication (except auth endpoints)
- Tokens expire after 24 hours
- Passwords are hashed with bcrypt
- Input validation on all endpoints
- SQL injection prevention via Prisma

---

## 📈 Rate Limits

Currently no rate limits in development. For production:
- Recommended: 100 requests/minute per user
- Burst: 200 requests/minute

---

## 🎯 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

**Total Endpoints**: 40+  
**New Endpoints**: 14  
**Status**: ✅ All Operational
