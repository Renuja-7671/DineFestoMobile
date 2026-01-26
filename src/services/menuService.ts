import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { MenuItem, Category } from '../types/menu';

const getAuthToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem('token');
};

export const menuService = {
  /**
   * Get all menu items
   */
  getMenuItems: async (): Promise<MenuItem[]> => {
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.MENU_ITEMS}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch menu items');
      }

      const result = await response.json();
      return result.data || result; // Handle both {success, data} and direct array responses
    } catch (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }
  },

  /**
   * Get a single menu item by ID
   */
  getMenuItem: async (itemId: number): Promise<MenuItem> => {
    try {
      const token = await getAuthToken();
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.MENU_ITEMS}/${itemId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch menu item');
      }

      const result = await response.json();
      return result.data || result;
    } catch (error) {
      console.error('Error fetching menu item:', error);
      throw error;
    }
  },

  /**
   * Get all categories
   */
  getCategories: async (): Promise<Category[]> => {
    try {
      const token = await getAuthToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.CATEGORIES}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }

      const result = await response.json();
      return result.data || result;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  /**
   * Get menu items by category
   */
  getMenuItemsByCategory: async (categoryId: number): Promise<MenuItem[]> => {
    try {
      const token = await getAuthToken();
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.MENU_ITEMS}?categoryId=${categoryId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch menu items by category');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching menu items by category:', error);
      throw error;
    }
  },

  /**
   * Search menu items
   */
  searchMenuItems: async (query: string): Promise<MenuItem[]> => {
    try {
      const token = await getAuthToken();
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.MENU_ITEMS}?search=${encodeURIComponent(query)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to search menu items');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error searching menu items:', error);
      throw error;
    }
  },
};
