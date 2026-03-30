import { createApiClient } from './client';

const client = createApiClient('/orders');

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED';
export type PaymentStatus = 'PENDING' | 'PAID';
export type PaymentMethod =
  | 'WALLET'
  | 'CRYPTO'
  | 'CARD'
  | 'BANK'
  | 'CASH_ON_DELIVERY'
  | 'OTHER';

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  priceAtOrder: number;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string | null;
    vendor: string;
  };
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  total: number;
  trackingNumber: string | null;
  carrier: string | null;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export const ordersAPI = {
  async list(): Promise<Order[]> {
    const response = await client.get('');
    return response.data;
  },

  async getById(orderId: string): Promise<Order> {
    const response = await client.get(`/${orderId}`);
    return response.data;
  },

  async createFromCart(paymentMethod: PaymentMethod): Promise<Order> {
    const response = await client.post('', { paymentMethod });
    return response.data;
  },
};
