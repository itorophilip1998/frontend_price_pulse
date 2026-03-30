import { createApiClient } from './client';

const client = createApiClient('/wallet');

export const walletAPI = {
  async getBalance(): Promise<{ balance: number; currency: string }> {
    const response = await client.get('');
    return response.data;
  },

  async addFunds(amount: number): Promise<{ balance: number; currency: string }> {
    const response = await client.post('/fund', { amount });
    return response.data;
  },
};
