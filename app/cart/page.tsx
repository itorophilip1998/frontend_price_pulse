'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/auth/logo';
import Link from 'next/link';
import { cartAPI, Cart } from '@/lib/api/cart';
import { ordersAPI, type PaymentMethod } from '@/lib/api/orders';

function CartContent() {
  const { user, signout } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('WALLET');

  const loadCart = useCallback(async () => {
    try {
      const data = await cartAPI.getCart();
      setCart(data);
      setError(null);
    } catch {
      setCart({ items: [], total: 0, count: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) {
      await handleRemove(itemId);
      return;
    }
    try {
      await cartAPI.updateQuantity(itemId, quantity);
      await loadCart();
    } catch {
      setError('Failed to update quantity');
    }
  };

  const handleRemove = async (itemId: string) => {
    try {
      await cartAPI.removeItem(itemId);
      await loadCart();
    } catch {
      setError('Failed to remove item');
    }
  };

  const handleClear = async () => {
    try {
      await cartAPI.clearCart();
      await loadCart();
    } catch {
      setError('Failed to clear cart');
    }
  };

  const handlePlaceOrder = async () => {
    if (!cart || cart.items.length === 0) return;
    setPlacing(true);
    setError(null);
    try {
      await ordersAPI.createFromCart(paymentMethod);
      await loadCart();
      window.location.href = '/orders';
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : null;
      setError(typeof message === 'string' ? message : 'Failed to place order');
    } finally {
      setPlacing(false);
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
                href="/wallet"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Wallet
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Cart</h1>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <p className="text-lg font-semibold text-gray-700">Your cart is empty</p>
            <Link
              href="/marketplace"
              className="inline-block mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-md"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <>
            <ul className="space-y-4 mb-8">
              {cart.items.map((item) => (
                <li
                  key={item.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4"
                >
                  {item.product.image ? (
                    <img
                      src={item.product.image}
                      alt=""
                      className="w-20 h-20 rounded-lg object-cover bg-gray-100"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-2xl">
                      —
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{item.product.name}</p>
                    <p className="text-sm text-gray-500">{item.product.vendor}</p>
                    <p className="text-sm font-medium text-gray-700 mt-1">
                      ₦{item.product.price.toLocaleString()} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-xl font-bold text-gray-900">
                  ₦{cart.total.toLocaleString()}
                </span>
              </div>
              <label htmlFor="payment-method" className="block text-sm font-semibold text-gray-800 mb-2">
                Payment method
              </label>
              <select
                id="payment-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full mb-4 border border-gray-300 rounded-xl px-3 py-2.5 text-gray-900 bg-white"
              >
                <option value="WALLET">Wallet</option>
                <option value="CRYPTO">Crypto</option>
                <option value="CARD">Card</option>
                <option value="BANK">Bank payment</option>
                <option value="CASH_ON_DELIVERY">Cash (pay on delivery)</option>
              </select>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50"
                >
                  Clear cart
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-md disabled:opacity-50"
                >
                  {placing ? 'Placing order...' : 'Proceed to checkout'}
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function CartPage() {
  return (
    <ProtectedRoute>
      <CartContent />
    </ProtectedRoute>
  );
}
