#!/bin/bash

# Quick script to restart the backend server

echo "🔄 Restarting backend server..."

# Find and kill existing node process on port 3000
PID=$(lsof -ti:3000)
if [ ! -z "$PID" ]; then
    echo "Stopping existing server (PID: $PID)..."
    kill -9 $PID
    sleep 1
fi

# Start backend
echo "Starting backend server..."
cd server
npm run dev
