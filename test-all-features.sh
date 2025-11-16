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
