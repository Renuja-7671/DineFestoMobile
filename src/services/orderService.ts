import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { Order, CreateOrderRequest } from '../types/order';

export const ORDERS_PAGE_SIZE = 5;

export type OrderStatusGroup = 'ACTIVE' | 'HISTORY';

export interface OrdersPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedOrdersResponse {
  data: Order[];
  pagination: OrdersPagination;
}

const getAuthToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem('token');
};

const authHeaders = async () => {
  const token = await getAuthToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

export const orderService = {
  createOrder: async (orderData: CreateOrderRequest): Promise<Order> => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}`, {
        method: 'POST',
        headers: await authHeaders(),
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create order');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },

  getOrdersPage: async ({
    page = 1,
    limit = ORDERS_PAGE_SIZE,
    statusGroup,
  }: {
    page?: number;
    limit?: number;
    statusGroup: OrderStatusGroup;
  }): Promise<PaginatedOrdersResponse> => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        statusGroup,
      });

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}?${params.toString()}`,
        {
          method: 'GET',
          headers: await authHeaders(),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const result = await response.json();
      return {
        data: result.data || [],
        pagination: result.pagination || {
          page,
          limit,
          total: result.data?.length || 0,
          totalPages: 1,
        },
      };
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },

  getOrderById: async (orderId: number): Promise<Order> => {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}/${orderId}`,
        {
          method: 'GET',
          headers: await authHeaders(),
        },
      );

      if (!response.ok) {
        throw new Error('Failed to fetch order');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  },

  cancelOrder: async (orderId: number): Promise<Order> => {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ORDERS}/${orderId}/cancel`,
        {
          method: 'PUT',
          headers: await authHeaders(),
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to cancel order');
      }

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw error;
    }
  },
};
