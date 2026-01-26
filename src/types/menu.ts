// Menu Types
export interface Category {
  categoryId: number;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  itemId: number;
  name: string;
  description: string;
  price: string | number; // Backend returns string, but can be number
  categoryId: number;
  category?: Category;
  imageUrl?: string;
  isAvailable: boolean;
  preparationTime?: number;
  createdAt: string;
  updatedAt: string;
}
