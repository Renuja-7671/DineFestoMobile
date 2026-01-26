# DineFesto Customer Mobile App

A React Native mobile application for restaurant customers, built with TypeScript and React Navigation.

## 🚀 Features

### ✅ Completed
- **Authentication System**
  - User registration with validation
  - Email/password login
  - Role-based access control (CUSTOMER only)
  - JWT token authentication
  - Persistent sessions with AsyncStorage
  - Show/hide password toggles
  
- **User Interface**
  - Material Design (React Native Paper)
  - Responsive layouts
  - Loading states and error handling
  - Welcome/Dashboard screen

### 🔄 Coming Soon
- Browse menu items
- Place food orders
- View order history
- Make table reservations
- Update user profile
- Push notifications
- Payment integration

## 📱 Tech Stack

- **React Native**: 0.83.1 (CLI, not Expo)
- **TypeScript**: Full type safety
- **React Navigation**: v6 (Native Stack)
- **React Native Paper**: Material Design UI
- **Axios**: HTTP client with interceptors
- **AsyncStorage**: Token persistence
- **React Native Vector Icons**: Icon library

## 📂 Project Structure

```
customer-app/
├── src/
│   ├── screens/           # UI screens
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   └── HomeScreen.tsx
│   ├── navigation/        # Navigation setup
│   │   └── AppNavigator.tsx
│   ├── services/          # Business logic
│   │   ├── api.ts         # Axios instance
│   │   └── authService.ts # Auth functions
│   ├── components/        # Reusable components (future)
│   ├── utils/             # Helper functions (future)
│   └── types/             # TypeScript types (future)
├── ios/                   # iOS native code
├── android/               # Android native code
└── App.tsx               # Root component
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Xcode 15+ (for iOS development)
- Android Studio (for Android development)
- CocoaPods (already installed)
- Backend API running at `http://localhost:5001`

### Installation

Dependencies and iOS pods are already installed. If you need to reinstall:

```bash
npm install
cd ios && pod install && cd ..
```

## 🚀 Running the App

### Backend Setup
**Important:** Make sure the backend API is running first:
```bash
cd /Users/renuja/Documents/Projects/RMS/backend
npm start
```
The API should be running at `http://localhost:5001`

### iOS Simulator

1. **Run the app:**
```bash
npx react-native run-ios
```

Or specify a device:
```bash
# iPhone 15 Pro
npx react-native run-ios --simulator="iPhone 15 Pro"

# iPhone 14
npx react-native run-ios --simulator="iPhone 14"
```

2. **List available simulators:**
```bash
xcrun simctl list devices
```

### Android Emulator

1. **Start an Android emulator first** (using Android Studio)

2. **Run the app:**
```bash
npx react-native run-android
```

## 🔧 Development

### Start Metro Bundler
```bash
npm start
```

### Clear Cache
```bash
npm start -- --reset-cache
```

### Rebuild iOS
```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

### Rebuild Android
```bash
cd android && ./gradlew clean && cd ..
npx react-native run-android
```

## 🌐 API Configuration

The app connects to the backend API via:
- **Base URL**: `http://localhost:5001/api`
- **Timeout**: 10 seconds

### Endpoints Used
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### iOS Localhost Note
The app uses `http://localhost:5001` for both iOS and Android. If you encounter connection issues on iOS:
- The iOS simulator can access `localhost` directly
- For physical devices, use your computer's IP address instead

## 🔐 Authentication Flow

1. **Initial Load**
   - App checks for stored JWT token
   - If token exists → Navigate to Home
   - If no token → Show Login screen

2. **Registration**
   - User fills form (name, email, phone, password)
   - Validation checks:
     - Name: min 2 characters
     - Email: valid format
     - Phone: optional, valid format
     - Password: min 6 characters
     - Confirm password: must match
   - Creates account with role "CUSTOMER"
   - Stores JWT token in AsyncStorage
   - Navigates to Home

3. **Login**
   - User enters email and password
   - Backend validates credentials
   - Checks user role (CUSTOMER only)
   - Stores JWT token in AsyncStorage
   - Navigates to Home

4. **Session Persistence**
   - JWT token stored in AsyncStorage
   - Token auto-attached to API requests
   - 401 errors trigger token cleanup
   - User stays logged in across app restarts

5. **Logout**
   - Clears AsyncStorage
   - Navigates back to Login

## 🎨 UI Components

### Material Design Theme
- Primary Color: `#6200ee` (Purple)
- Text Input: Outlined style
- Buttons: Contained and Text modes
- Cards: Elevated with rounded corners

### Icons
Using Material Community Icons:
- `account` - User profile
- `email` - Email input
- `lock` - Password input
- `eye`/`eye-off` - Password visibility
- `food`, `calendar`, `history` - Quick actions

## 🐛 Troubleshooting

### Metro Bundler Issues
```bash
npm start -- --reset-cache
```

### iOS Build Fails
```bash
cd ios
pod deintegrate
pod install
cd ..
npx react-native run-ios
```

### Android Build Fails
```bash
cd android
./gradlew clean
cd ..
npx react-native run-android
```

### Cannot Connect to Backend
1. Verify backend is running: `curl http://localhost:5001/api/auth/ping`
2. Check backend logs for errors
3. For iOS device testing, use your computer's IP instead of localhost
4. For Android emulator, use `10.0.2.2` instead of `localhost`

### Token Errors (401)
- Clear app data: Uninstall and reinstall app
- Check backend token expiration settings
- Verify backend CORS configuration

## 📝 Testing Credentials

Create a test customer account:
```bash
# Via mobile app registration, or via backend API:
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test Customer",
    "email": "customer@test.com",
    "password": "test123",
    "role": "CUSTOMER"
  }'
```

## 🔜 Next Steps

1. **Menu Browsing**
   - List menu categories
   - Show menu items with images
   - Filter and search functionality

2. **Order Management**
   - Add items to cart
   - Customize orders
   - Place orders
   - Track order status
   - View order history

3. **Reservations**
   - Check table availability
   - Book tables
   - Manage reservations
   - Receive confirmations

4. **Profile Management**
   - Edit user details
   - Change password
   - Manage addresses
   - Notification preferences

5. **Additional Features**
   - Push notifications
   - Payment integration
   - Loyalty program
   - Ratings and reviews

## 📄 License

This project is part of the DineFesto Restaurant Management System.

## 👥 Support

For issues or questions:
- Check backend logs at `/Users/renuja/Documents/Projects/RMS/backend`
- Review React Native logs in Metro bundler
- Inspect device logs in Xcode (iOS) or Android Studio (Android)


For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
# DineFestoMobile
