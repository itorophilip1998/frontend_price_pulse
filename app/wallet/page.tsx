'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/auth/logo';
import Link from 'next/link';
import { walletAPI } from '@/lib/api/wallet';

function WalletContent() {
  const { user, signout } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [currency, setCurrency] = useState('NGN');
  const [loading, setLoading] = useState(true);
  const [fundAmount, setFundAmount] = useState('');
  const [funding, setFunding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBalance = useCallback(async () => {
    try {
      const data = await walletAPI.getBalance();
      setBalance(data.balance);
      setCurrency(data.currency || 'NGN');
      setError(null);
    } catch {
      setBalance(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  const handleFund = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(fundAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid amount');
      return;
    }
    setFunding(true);
    setError(null);
    try {
      const data = await walletAPI.addFunds(amount);
      setBalance(data.balance);
      setFundAmount('');
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(typeof message === 'string' ? message : 'Failed to add funds');
    } finally {
      setFunding(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Logo />
            <div className="flex items-center gap-4">
              <Link
                href="/orders"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Orders
              </Link>
              <Link
                href="/marketplace"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Marketplace
              </Link>
              <Link
                href="/cart"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Cart
              </Link>
              <Link
                href="/dashboard"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Dashboard
              </Link>
              <span className="text-base text-gray-500">{user?.email}</span>
              <button
                onClick={signout}
                className="px-6 py-2.5 text-base font-semibold text-white rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Wallet</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
              <p className="text-sm text-gray-500">Available balance</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                ₦{balance != null ? balance.toLocaleString() : '0'}
              </p>
              <p className="text-sm text-gray-500 mt-1">{currency}</p>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Add money</h2>
              <form onSubmit={handleFund} className="space-y-4">
                <div>
                  <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                    Amount (₦)
                  </label>
                  <input
                    id="amount"
                    type="number"
                    min="1"
                    step="1"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={funding}
                  className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-md disabled:opacity-50"
                >
                  {funding ? 'Adding...' : 'Add funds'}
                </button>
              </form>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function WalletPage() {
  return (
    <ProtectedRoute>
      <WalletContent />
    </ProtectedRoute>
  );
}
