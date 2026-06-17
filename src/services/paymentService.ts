/**
 * Payment Service
 * Handles all payment-related API calls
 */

import api from './api';

export interface PaymentIntent {
  clientSecret: string;
  paymentIntentId: string;
}

export interface OrderData {
  type: 'DINE_IN' | 'TAKEAWAY';
  items: Array<{
    menuItemId: number;
    quantity: number;
    specialInstructions?: string;
  }>;
}

export interface PaymentConfirmation {
  success: boolean;
  order: any;
  message: string;
}

export interface PaymentHistory {
  paymentId: number;
  orderId: number;
  amount: number;
  method: string;
  status: string;
  transactionId: string;
  createdAt: string;
  order: {
    orderId: number;
    type: string;
    status: string;
    totalPrice: number;
    createdAt: string;
  };
}

class PaymentService {
  /**
   * Get Stripe publishable key
   */
  async getPublishableKey(): Promise<string> {
    try {
      const response = await api.get('/payments/config');
      return response.data.publishableKey;
    } catch (error) {
      console.error('Error fetching publishable key:', error);
      throw error;
    }
  }

  /**
   * Create payment intent
   */
  async createPaymentIntent(
    amount: number,
    orderType: string,
    items: any[]
  ): Promise<PaymentIntent> {
    try {
      const response = await api.post('/payments/create-payment-intent', {
        amount,
        orderType,
        items,
      });
      return response.data;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Confirm payment and create order
   */
  async confirmPayment(
    paymentIntentId: string,
    orderData: OrderData
  ): Promise<PaymentConfirmation> {
    try {
      const response = await api.post('/payments/confirm', {
        paymentIntentId,
        orderData,
      });
      return response.data;
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw error;
    }
  }

  /**
   * Get payment status
   */
  async getPaymentStatus(paymentIntentId: string): Promise<any> {
    try {
      const response = await api.get(`/payments/status/${paymentIntentId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting payment status:', error);
      throw error;
    }
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(): Promise<PaymentHistory[]> {
    try {
      const response = await api.get('/payments/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw error;
    }
  }
}

export const paymentService = new PaymentService();
