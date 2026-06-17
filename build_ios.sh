#!/bin/bash

# Script to build iOS app and capture full logs

cd "$(dirname "$0")/ios"

echo "=== Cleaning build directory ==="
rm -rf build

echo ""
echo "=== Building with xcodebuild ==="
xcodebuild -workspace CustomerApp.xcworkspace \
  -scheme CustomerApp \
  -configuration Debug \
  -sdk iphonesimulator \
  -destination 'platform=iOS Simulator,name=iPhone 17,OS=latest' \
  clean build \
  2>&1 | tee build.log

BUILD_EXIT_CODE=${PIPESTATUS[0]}

echo ""
echo "=== Build exit code: $BUILD_EXIT_CODE ==="

if [ $BUILD_EXIT_CODE -ne 0 ]; then
  echo ""
  echo "=== ERRORS FOUND ==="
  grep -A 5 "error:" build.log | tail -20
fi
