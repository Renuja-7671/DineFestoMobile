import {Platform} from 'react-native';

// API Configuration
// For iOS Simulator: Use localhost or your computer's IP
// For Android Emulator: Use 10.0.2.2 (special alias for host machine)
// For Physical Device: Use your computer's IP address (e.g., 192.168.1.x)

const getBaseURL = () => {
  if (__DEV__) {
    // Development mode
    if (Platform.OS === 'android') {
      // Android emulator uses 10.0.2.2 to access host machine's localhost
      return 'http://10.0.2.2:5001/api';
    } else {
      // iOS simulator - using computer's local IP address
      // Your computer's IP: 192.168.1.65
      // If localhost doesn't work, this IP should work for both simulator and physical devices
      return 'http://192.168.1.65:5001/api';
    }
  } else {
    // Production mode - replace with your actual API URL
    return 'https://your-production-api.com/api';
  }
};

export const API_CONFIG = {
  BASE_URL: getBaseURL(),
  TIMEOUT: 10000,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  
  // Menu
  MENU_ITEMS: '/menu',
  CATEGORIES: '/menu/categories',
  
  // Orders
  ORDERS: '/orders',
  
  // Reservations
  RESERVATIONS: '/reservations',
  
  // Profile
  PROFILE: '/profile',
  CHANGE_PASSWORD: '/profile/change-password',
};
