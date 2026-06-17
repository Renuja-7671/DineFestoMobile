import {Platform} from 'react-native';

/** Deployed backend on Vercel */
export const VERCEL_API_URL = 'https://dinefesto-backend.vercel.app/api';

/**
 * When true, the app uses the Vercel backend in both dev and release builds.
 * Set to false to use a local backend (localhost / 10.0.2.2) during development.
 */
export const USE_VERCEL_BACKEND = true;

/**
 * When testing on a physical Android device against a local backend, set this to
 * your computer's LAN IP, e.g. '192.168.1.42'.
 */
export const ANDROID_DEV_HOST = '10.0.2.2';

const getLocalDevURL = () => {
  const host = Platform.OS === 'android' ? ANDROID_DEV_HOST : 'localhost';
  return `http://${host}:5001/api`;
};

export const getBaseURL = () => {
  if (__DEV__ && !USE_VERCEL_BACKEND) {
    return getLocalDevURL();
  }
  return VERCEL_API_URL;
};

export const API_CONFIG = {
  get BASE_URL() {
    return getBaseURL();
  },
  TIMEOUT: 15000,
};

export const API_ENDPOINTS = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  MENU_ITEMS: '/menu',
  CATEGORIES: '/menu/categories',
  ORDERS: '/orders',
  RESERVATIONS: '/reservations',
  RESERVATION_PAYMENT_INTENT: '/reservations/payment-intent',
  RESERVATION_CONFIRM_PAYMENT: '/reservations/confirm-with-payment',
  PROFILE: '/profile',
  CHANGE_PASSWORD: '/profile/change-password',
  CHATBOT_STATUS: '/chatbot/status',
  CHATBOT_MESSAGE: '/chatbot/message',
};
