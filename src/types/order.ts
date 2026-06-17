// Order Types
export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
export type OrderType = 'DINE_IN' | 'TAKEAWAY';

export interface OrderItem {
  orderItemId: number;
  orderId: number;
  menuItemId: number;
  menuItem?: {
    itemId: number;
    name: string;
    price: number;
    imageUrl?: string;
  };
  quantity: number;
  price: number;
  specialInstructions?: string;
}

export interface Order {
  orderId: number;
  customerId: number;
  type: OrderType;
  status: OrderStatus;
  totalAmount: number;
  notes?: string;
  staff?: {
    employeeId: number;
    fullName?: string;
    user?: {
      fullName?: string;
      email?: string;
    };
  } | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  type: OrderType;
  items: {
    menuItemId: number;
    quantity: number;
    specialInstructions?: string;
  }[];
  notes?: string;
}

// Cart Types (local state)
export interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
  imageUrl?: string;
}
