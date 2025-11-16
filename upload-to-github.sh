#!/bin/bash

# MSME Digital Backbone - GitHub Upload Script
# This script will help you upload your project to GitHub

echo "🚀 MSME Digital Backbone - GitHub Upload"
echo "========================================"
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing git repository..."
    git init
    echo "✅ Git initialized"
else
    echo "✅ Git repository already exists"
fi

echo ""
echo "📋 Checking git status..."
git status

echo ""
echo "📝 Adding all files..."
git add .

echo ""
echo "💾 Creating commit..."
git commit -m "feat: Complete MSME Digital Backbone with 10 features

- Implemented all 10 pages (Dashboard, Invoices, Expenses, GST, Credit, Factoring, Compliance, GST Filing, Ledger, Payments)
- Added 9 new backend features with 25+ API endpoints
- Enhanced dashboard with AI insights and working capital metrics
- Complete frontend with Material-UI
- Full CRUD operations for all features
- Comprehensive documentation

Features:
✅ Invoice Management - Create, track, manage invoices
✅ Expense Tracking - Categorize and monitor spending
✅ GST Automation - Auto-calculate and file GST
✅ Credit Scoring - Real-time credit assessment
✅ Invoice Factoring - Get instant cash for invoices
✅ Compliance Monitoring - Track compliance scores
✅ GST Filing - One-click GST return filing
✅ Automated Ledger - Double-entry bookkeeping
✅ UPI Payments - Make and track payments
✅ AI Insights - Smart business recommendations

Tech Stack:
- Frontend: React 18 + TypeScript + Material-UI + Vite
- Backend: Node.js + Express + Prisma ORM
- Database: PostgreSQL / SQLite"

echo ""
echo "✅ Commit created!"
echo ""
echo "📤 Next steps:"
echo "1. Create a new repository on GitHub (https://github.com/new)"
echo "2. Copy the repository URL"
echo "3. Run these commands:"
echo ""
echo "   git remote add origin YOUR_GITHUB_REPO_URL"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "Or if you already have a remote:"
echo "   git push origin main"
echo ""
echo "🎉 Done! Your code is ready to push to GitHub!"
