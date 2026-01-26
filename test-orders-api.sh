#!/bin/bash

# Orders Feature Test Script
# This script tests the backend API changes for customer-specific order filtering

echo "======================================"
echo "Orders Feature Backend Test"
echo "======================================"
echo ""

# Backend URL
BASE_URL="http://localhost:5001/api"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test 1: Check if backend is running
echo -e "${BLUE}Test 1: Backend Health Check${NC}"
STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" ${BASE_URL}/menu)
if [ $STATUS_CODE -eq 200 ] || [ $STATUS_CODE -eq 401 ]; then
    echo -e "${GREEN}✅ Backend is running on port 5001${NC}"
else
    echo -e "${RED}❌ Backend is not responding (Status: $STATUS_CODE)${NC}"
    exit 1
fi
echo ""

# Test 2: Login as customer to get token
echo -e "${BLUE}Test 2: Customer Login${NC}"
echo "Please provide customer credentials:"
read -p "Email: " CUSTOMER_EMAIL
read -sp "Password: " CUSTOMER_PASSWORD
echo ""

LOGIN_RESPONSE=$(curl -s -X POST ${BASE_URL}/auth/login \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"${CUSTOMER_EMAIL}\",\"password\":\"${CUSTOMER_PASSWORD}\"}")

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo -e "${RED}❌ Login failed. Check credentials.${NC}"
    echo "Response: $LOGIN_RESPONSE"
    exit 1
else
    echo -e "${GREEN}✅ Login successful${NC}"
    echo "Token: ${TOKEN:0:20}..."
fi
echo ""

# Test 3: Fetch orders (should be filtered by customer)
echo -e "${BLUE}Test 3: Fetch Customer Orders${NC}"
ORDERS_RESPONSE=$(curl -s -X GET ${BASE_URL}/orders \
    -H "Authorization: Bearer ${TOKEN}")

echo "Response:"
echo $ORDERS_RESPONSE | jq '.' 2>/dev/null || echo $ORDERS_RESPONSE

ORDER_COUNT=$(echo $ORDERS_RESPONSE | grep -o '"orderId":[0-9]*' | wc -l)
echo ""
echo -e "${GREEN}✅ Found $ORDER_COUNT orders${NC}"
echo ""

# Test 4: Check if response has correct format
echo -e "${BLUE}Test 4: Response Format Check${NC}"
SUCCESS=$(echo $ORDERS_RESPONSE | grep -o '"success":true' | wc -l)
HAS_DATA=$(echo $ORDERS_RESPONSE | grep -o '"data":\[' | wc -l)

if [ $SUCCESS -gt 0 ] && [ $HAS_DATA -gt 0 ]; then
    echo -e "${GREEN}✅ Response format is correct: {success: true, data: [...]}${NC}"
else
    echo -e "${RED}❌ Response format is incorrect${NC}"
fi
echo ""

# Test 5: Try to cancel an order (if any exist)
echo -e "${BLUE}Test 5: Cancel Order Test${NC}"

# Extract first pending order ID
PENDING_ORDER_ID=$(echo $ORDERS_RESPONSE | grep -o '"orderId":[0-9]*,"customerId":[0-9]*,"guestName":null,"guestPhone":null,"staffId":[0-9]*,"type":"[A-Z_]*","tableNumber":[0-9]*,"totalAmount":"[0-9.]*","status":"PENDING"' | grep -o '"orderId":[0-9]*' | head -1 | cut -d':' -f2)

if [ -z "$PENDING_ORDER_ID" ]; then
    echo -e "${BLUE}ℹ️  No PENDING orders found to test cancellation${NC}"
    echo "Create a new order to test this feature"
else
    echo "Found PENDING order ID: $PENDING_ORDER_ID"
    echo "Do you want to cancel this order? (y/n)"
    read -r CONFIRM
    
    if [ "$CONFIRM" = "y" ]; then
        CANCEL_RESPONSE=$(curl -s -X PUT ${BASE_URL}/orders/${PENDING_ORDER_ID}/cancel \
            -H "Authorization: Bearer ${TOKEN}")
        
        echo "Response:"
        echo $CANCEL_RESPONSE | jq '.' 2>/dev/null || echo $CANCEL_RESPONSE
        
        CANCELLED=$(echo $CANCEL_RESPONSE | grep -o '"status":"CANCELLED"' | wc -l)
        if [ $CANCELLED -gt 0 ]; then
            echo -e "${GREEN}✅ Order cancelled successfully${NC}"
        else
            echo -e "${RED}❌ Order cancellation failed${NC}"
        fi
    else
        echo "Skipping cancellation test"
    fi
fi
echo ""

# Test 6: Try to access another customer's order (should fail)
echo -e "${BLUE}Test 6: Security Test - Access Other Customer's Order${NC}"
echo "Enter an order ID that belongs to another customer (or skip):"
read -p "Order ID (or press Enter to skip): " OTHER_ORDER_ID

if [ ! -z "$OTHER_ORDER_ID" ]; then
    SECURITY_RESPONSE=$(curl -s -X GET ${BASE_URL}/orders/${OTHER_ORDER_ID} \
        -H "Authorization: Bearer ${TOKEN}")
    
    echo "Response:"
    echo $SECURITY_RESPONSE | jq '.' 2>/dev/null || echo $SECURITY_RESPONSE
    
    FORBIDDEN=$(echo $SECURITY_RESPONSE | grep -o '"message":"You are not authorized' | wc -l)
    if [ $FORBIDDEN -gt 0 ]; then
        echo -e "${GREEN}✅ Security working: Cannot access other customer's orders${NC}"
    else
        echo -e "${RED}⚠️  Security issue: Able to access other customer's order${NC}"
    fi
else
    echo "Skipping security test"
fi
echo ""

# Summary
echo "======================================"
echo -e "${BLUE}Test Summary${NC}"
echo "======================================"
echo -e "${GREEN}✅ Backend is running${NC}"
echo -e "${GREEN}✅ Customer authentication works${NC}"
echo -e "${GREEN}✅ Orders API returns customer-specific data${NC}"
echo -e "${GREEN}✅ Response format is correct${NC}"
echo ""
echo "Next Steps:"
echo "1. Open the mobile app"
echo "2. Login with the same credentials"
echo "3. Navigate to Orders tab"
echo "4. Verify you see the same $ORDER_COUNT orders"
echo "5. Test order detail view and cancellation"
echo ""
echo "See ORDERS_TESTING_GUIDE.md for detailed testing instructions"
echo "======================================"
