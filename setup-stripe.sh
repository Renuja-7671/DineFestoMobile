#!/bin/bash

echo "🎨 Setting up Stripe Payment Integration..."
echo ""

# Step 1: Install iOS Pods
echo "📱 Installing iOS dependencies..."
cd /Users/renuja/Documents/Projects/RMS/mobile/customer-app/ios
pod install
cd ..

echo ""
echo "✅ Stripe integration setup complete!"
echo ""
echo "⚠️  IMPORTANT NEXT STEPS:"
echo ""
echo "1. Get your Stripe API keys:"
echo "   - Go to: https://dashboard.stripe.com/test/apikeys"
echo "   - Copy your test keys (pk_test_... and sk_test_...)"
echo ""
echo "2. Add to backend .env file:"
echo "   File: /Users/renuja/Documents/Projects/RMS/backend/.env"
echo ""
echo "   Add these lines:"
echo "   STRIPE_SECRET_KEY=sk_test_your_secret_key_here"
echo "   STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here"
echo ""
echo "3. Restart the backend server:"
echo "   cd /Users/renuja/Documents/Projects/RMS/backend"
echo "   npm run dev"
echo ""
echo "4. Rebuild the mobile app:"
echo "   cd /Users/renuja/Documents/Projects/RMS/mobile/customer-app"
echo "   npx react-native run-ios"
echo ""
echo "5. Test with Stripe test card:"
echo "   Card: 4242 4242 4242 4242"
echo "   Expiry: Any future date"
echo "   CVC: Any 3 digits"
echo ""
echo "📚 Documentation: STRIPE_INTEGRATION_GUIDE.md"
