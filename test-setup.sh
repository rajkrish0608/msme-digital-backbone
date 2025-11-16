#!/bin/bash

echo "🧪 MSME Digital Backbone - Setup Test"
echo "====================================="
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js installed: $NODE_VERSION"
else
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo "✅ npm installed: $NPM_VERSION"
else
    echo "❌ npm not found"
    exit 1
fi

echo ""
echo "📦 Checking project structure..."

# Check if key files exist
if [ -f "package.json" ]; then
    echo "✅ Root package.json found"
else
    echo "❌ Root package.json not found"
fi

if [ -f "client/package.json" ]; then
    echo "✅ Client package.json found"
else
    echo "❌ Client package.json not found"
fi

if [ -f "server/package.json" ]; then
    echo "✅ Server package.json found"
else
    echo "❌ Server package.json not found"
fi

if [ -f "server/prisma/schema.prisma" ]; then
    echo "✅ Prisma schema found"
else
    echo "❌ Prisma schema not found"
fi

echo ""
echo "🎯 Setup Instructions:"
echo ""
echo "Since PostgreSQL is not installed, use SQLite for testing:"
echo ""
echo "1. Setup SQLite database:"
echo "   cp server/.env.sqlite server/.env"
echo "   cp server/prisma/schema-sqlite.prisma server/prisma/schema.prisma"
echo ""
echo "2. Install dependencies:"
echo "   npm install"
echo ""
echo "3. Setup database:"
echo "   cd server"
echo "   npx prisma migrate dev --name init"
echo "   npm run db:seed"
echo "   cd .."
echo ""
echo "4. Start application:"
echo "   npm run dev"
echo ""
echo "5. Open browser:"
echo "   http://localhost:5173"
echo ""
echo "6. Login with demo credentials:"
echo "   Email: demo@msme.com"
echo "   Password: Demo@123"
echo ""
echo "📖 For detailed testing instructions, see TESTING.md"
