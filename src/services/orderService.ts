import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { Order, CreateOrderRequest } from '../types/order';

const getAuthToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem('token');
};

export const orderService = {
  /**
   * Create a new order
   */
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create order');
      }

      const result = await response.json();
      // Backend returns {success: true, data: {...}}
      return result.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  /**
   * Get all orders for the current user
   */
  getOrders: async (): Promise<Order[]> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const result = await response.json();
      // Backend returns {success: true, data: [...]}
      return result.data || [];
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },

  /**
   * Get a single order by ID
   */
  getOrderById: async (orderId: number): Promise<Order> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}/${orderId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch order');
      }

      const result = await response.json();
      // Backend returns {success: true, data: {...}}
      return result.data;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  },

  /**
   * Cancel an order
   */
  cancelOrder: async (orderId: number): Promise<Order> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}/${orderId}/cancel`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to cancel order');
      }

      const result = await response.json();
      // Backend returns {success: true, data: {...}}
      return result.data;
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw error;
    }
  },

  /**
   * Get active orders (PENDING, PREPARING, READY)
   */
  getActiveOrders: async (): Promise<Order[]> => {
    try {
      const allOrders = await orderService.getOrders();
      return allOrders.filter(order => 
        ['PENDING', 'PREPARING', 'READY'].includes(order.status)
      );
    } catch (error) {
      console.error('Error fetching active orders:', error);
      throw error;
    }
  },

  /**
   * Get order history (COMPLETED, CANCELLED)
   */
  getOrderHistory: async (): Promise<Order[]> => {
    try {
      const allOrders = await orderService.getOrders();
      return allOrders.filter(order => 
        ['COMPLETED', 'CANCELLED', 'SERVED'].includes(order.status)
      );
    } catch (error) {
      console.error('Error fetching order history:', error);
      throw error;
    }
  },
};
