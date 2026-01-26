#!/bin/bash

# DineFesto Customer App - Quick Start Script
# Run this script to start the mobile app

echo "🚀 Starting DineFesto Customer App..."
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Must run from customer-app directory"
    echo "📍 Navigate to: /Users/renuja/Documents/Projects/RMS/mobile/customer-app"
    exit 1
fi

# Check if backend is running
echo "🔍 Checking if backend is running..."
if curl -s http://localhost:5001/api/auth/ping > /dev/null 2>&1; then
    echo "✅ Backend is running at http://localhost:5001"
else
    echo "⚠️  Backend is not running!"
    echo "📝 Start backend first:"
    echo "   cd /Users/renuja/Documents/Projects/RMS/backend"
    echo "   npm start"
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo "📱 Choose platform:"
echo "1) iOS Simulator (default)"
echo "2) Android Emulator"
echo "3) Just start Metro bundler"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
    2)
        echo "🤖 Starting Android app..."
        echo "⚠️  Make sure Android emulator is running!"
        npx react-native run-android
        ;;
    3)
        echo "📦 Starting Metro bundler only..."
        npm start
        ;;
    *)
        echo "📱 Starting iOS app..."
        echo "🔍 Available simulators:"
        xcrun simctl list devices | grep "iPhone" | head -5
        echo ""
        npx react-native run-ios
        ;;
esac
