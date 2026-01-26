import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { Reservation, CreateReservationRequest } from '../types/reservation';

const getAuthToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem('token');
};

export const reservationService = {
  /**
   * Create a new reservation
   */
  createReservation: async (reservationData: CreateReservationRequest): Promise<Reservation> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      console.log('Creating reservation with data:', reservationData);

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.RESERVATIONS}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reservationData),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const error = await response.json();
        console.error('Backend error response:', error);
        throw new Error(error.message || 'Failed to create reservation');
      }

      const result = await response.json();
      console.log('Reservation created successfully:', result);
      return result.data || result;
    } catch (error) {
      console.error('Error creating reservation:', error);
      throw error;
    }
  },

  /**
   * Get all reservations for the current user
   */
  getReservations: async (): Promise<Reservation[]> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.RESERVATIONS}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reservations');
      }

      const result = await response.json();
      return result.data || result;
    } catch (error) {
      console.error('Error fetching reservations:', error);
      throw error;
    }
  },

  /**
   * Get a single reservation by ID
   */
  getReservationById: async (reservationId: number): Promise<Reservation> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.RESERVATIONS}/${reservationId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch reservation');
      }

      const result = await response.json();
      return result.data || result;
    } catch (error) {
      console.error('Error fetching reservation:', error);
      throw error;
    }
  },

  /**
   * Cancel a reservation
   */
  cancelReservation: async (reservationId: number): Promise<Reservation> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.RESERVATIONS}/${reservationId}/cancel`,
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
        throw new Error(error.message || 'Failed to cancel reservation');
      }

      const result = await response.json();
      return result.data || result;
    } catch (error) {
      console.error('Error cancelling reservation:', error);
      throw error;
    }
  },

  /**
   * Update a reservation
   */
  updateReservation: async (
    reservationId: number,
    updateData: Partial<CreateReservationRequest>
  ): Promise<Reservation> => {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_ENDPOINTS.RESERVATIONS}/${reservationId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updateData),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update reservation');
      }

      const result = await response.json();
      return result.data || result;
    } catch (error) {
      console.error('Error updating reservation:', error);
      throw error;
    }
  },

  /**
   * Get upcoming reservations (PENDING, CONFIRMED)
   */
  getUpcomingReservations: async (): Promise<Reservation[]> => {
    try {
      const allReservations = await reservationService.getReservations();
      const now = new Date();
      return allReservations.filter(reservation => {
        const reservationTime = new Date(reservation.reservationTime);
        return reservationTime >= now && ['PENDING', 'CONFIRMED'].includes(reservation.status);
      });
    } catch (error) {
      console.error('Error fetching upcoming reservations:', error);
      throw error;
    }
  },

  /**
   * Get past reservations
   */
  getPastReservations: async (): Promise<Reservation[]> => {
    try {
      const allReservations = await reservationService.getReservations();
      const now = new Date();
      return allReservations.filter(reservation => {
        const reservationTime = new Date(reservation.reservationTime);
        return reservationTime < now || ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(reservation.status);
      });
    } catch (error) {
      console.error('Error fetching past reservations:', error);
      throw error;
    }
  },
};
