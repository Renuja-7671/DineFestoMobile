/**
 * Utility functions for formatting and handling prices
 */

/**
 * Safely convert price to number
 * Handles both string and number types from backend
 */
export const toNumber = (price: string | number): number => {
  if (typeof price === 'number') {
    return price;
  }
  const parsed = parseFloat(price);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Format price for display with currency symbol
 */
export const formatPrice = (price: string | number, currency: string = 'LKR'): string => {
  const numPrice = toNumber(price);
  return `${currency} ${numPrice.toFixed(2)}`;
};

/**
 * Calculate total price for cart items
 */
export const calculateTotal = (items: Array<{price: number; quantity: number}>): number => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

/**
 * Format total with currency
 */
export const formatTotal = (total: number, currency: string = 'LKR'): string => {
  return `${currency} ${total.toFixed(2)}`;
};
