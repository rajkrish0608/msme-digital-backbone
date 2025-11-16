#!/bin/bash

echo "🚀 MSME Digital Backbone - Quick Start Script"
echo "=============================================="
echo ""

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

echo "✅ PostgreSQL found"
echo ""

# Check if database exists
DB_EXISTS=$(psql -U postgres -lqt | cut -d \| -f 1 | grep -w msme_db | wc -l)

if [ $DB_EXISTS -eq 0 ]; then
    echo "📦 Creating database 'msme_db'..."
    psql -U postgres -c "CREATE DATABASE msme_db;"
    echo "✅ Database created"
else
    echo "✅ Database 'msme_db' already exists"
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🔄 Running database migrations..."
npm run db:migrate

echo ""
echo "🌱 Seeding database with demo data..."
npm run db:seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎉 You can now start the application with:"
echo "   npm run dev"
echo ""
echo "📧 Demo credentials:"
echo "   Email: demo@msme.com"
echo "   Password: Demo@123"
echo ""
echo "🌐 Frontend will be available at: http://localhost:5173"
echo "🔌 Backend API will be available at: http://localhost:3000"
