// Reservation Types
export interface Reservation {
  reservationId: number;
  customerId: number;
  customer?: {
    customerId: number;
    fullName: string;
    phoneNumber: string;
    user: {
      email: string;
    };
  };
  reservationTime: string;
  durationMinutes?: number;
  guestCount: number; // Changed from numberOfGuests to match DB schema
  status: 'PENDING' | 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  tableNumber: number;
  reservationAmount?: number;
  onlinePaidAmount?: number;
  remainingAmount?: number;
  paymentStatus?: 'PENDING' | 'PARTIAL' | 'PAID';
  paymentTransactionId?: string;
}

export interface CreateReservationRequest {
  reservationTime: string; // ISO date string
  numberOfGuests: number; // API accepts this, backend converts to guestCount
  durationMinutes: number;
  tableNumber: number;
}

export interface ReservationConfig {
  totalTables: number;
  maxGuestsPerTable: number;
  amountPerGuest: number;
  durationOptionsMinutes: number[];
}

export interface AvailableTablesResponse {
  availableTables: number[];
  reservedTables: number[];
  totalTables: number;
  maxGuestsPerTable: number;
  durationMinutes: number;
}
