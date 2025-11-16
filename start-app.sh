#!/bin/bash

# MSME Digital Backbone - Quick Start Script
# This script starts both backend and frontend servers

echo "🚀 Starting MSME Digital Backbone..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if node_modules exist
echo "${BLUE}Checking dependencies...${NC}"

if [ ! -d "server/node_modules" ]; then
    echo "${YELLOW}Installing backend dependencies...${NC}"
    cd server && npm install && cd ..
fi

if [ ! -d "client/node_modules" ]; then
    echo "${YELLOW}Installing frontend dependencies...${NC}"
    cd client && npm install && cd ..
fi

echo "${GREEN}✓ Dependencies ready${NC}"
echo ""

# Check if .env exists
if [ ! -f "server/.env" ]; then
    echo "${YELLOW}⚠️  Warning: server/.env not found${NC}"
    echo "Creating default .env file..."
    cat > server/.env << EOF
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key-change-in-production"
PORT=3000
NODE_ENV=development
EOF
    echo "${GREEN}✓ Created server/.env${NC}"
fi

echo ""
echo "${GREEN}Starting servers...${NC}"
echo ""
echo "${BLUE}Backend:${NC}  http://localhost:3000"
echo "${BLUE}Frontend:${NC} http://localhost:5173"
echo ""
echo "${YELLOW}Press Ctrl+C to stop both servers${NC}"
echo ""

# Start backend in background
cd server
npm run dev &
BACKEND_PID=$!

# Wait a bit for backend to start
sleep 3

# Start frontend in background
cd ../client
npm run dev &
FRONTEND_PID=$!

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
