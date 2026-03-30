import { createApiClient } from './client';

const client = createApiClient('/cart');

export interface CartItem {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    originalPrice?: number;
    image?: string | null;
    discount?: number;
    vendor: string;
  };
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  count: number;
}

export const cartAPI = {
  async getCart(): Promise<Cart> {
    const response = await client.get('');
    return response.data;
  },

  async addToCart(productId: string, quantity: number = 1): Promise<CartItem> {
    const response = await client.post('/add', { productId, quantity });
    return response.data;
  },

  async updateQuantity(itemId: string, quantity: number): Promise<CartItem | null> {
    const response = await client.put(`/${itemId}`, { quantity });
    return response.data;
  },

  async removeItem(itemId: string): Promise<void> {
    await client.delete(`/${itemId}`);
  },

  async clearCart(): Promise<void> {
    await client.delete('');
  },
};
