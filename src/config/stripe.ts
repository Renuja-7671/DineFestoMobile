/**
 * Stripe Configuration
 * Contains Stripe publishable key and initialization
 */

export const STRIPE_CONFIG = {
  // This will be fetched from backend
  publishableKey: '', // Will be set dynamically
  merchantDisplayName: 'DineFesto Restaurant',
  merchantIdentifier: 'merchant.com.dinefesto',
  urlScheme: 'dinefesto',
};

// Stripe test cards for development
export const TEST_CARDS = {
  SUCCESS: '4242424242424242',
  DECLINED: '4000000000009995',
  REQUIRES_AUTH: '4000002500003155',
};

export const CURRENCY = 'LKR';
