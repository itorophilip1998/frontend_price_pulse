'use client';

import { useState, useEffect, useCallback } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/auth/logo';
import Link from 'next/link';
import { ordersAPI, Order } from '@/lib/api/orders';

function OrdersContent() {
  const { user, signout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await ordersAPI.list();
      setOrders(data ?? []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusColor = (status: Order['status']) => {
    switch (status) {
      case 'DELIVERED':
        return 'bg-green-100 text-green-800';
      case 'SHIPPED':
        return 'bg-blue-100 text-blue-800';
      case 'CONFIRMED':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-amber-100 text-amber-800';
    }
  };

  const paymentLabel = (order: Order) => {
    const status = order.paymentStatus ?? 'PAID';
    const method = order.paymentMethod ?? 'WALLET';
    const methodStr = method === 'WALLET' ? 'Wallet' : method === 'CARD' ? 'Card' : 'Other';
    return status === 'PAID' ? `Paid · ${methodStr}` : 'Payment pending';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Logo />
            <div className="flex items-center gap-4">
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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="text-sm font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <p className="text-lg font-semibold text-gray-700">No orders yet</p>
            <p className="text-gray-500 mt-2">Place an order from your cart to see it here</p>
            <Link
              href="/marketplace"
              className="inline-block mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-md"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-purple-300 hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-semibold text-gray-900">
                      #{order.id.slice(-8).toUpperCase()}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${statusColor(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{formatDate(order.createdAt)}</p>
                  <p className="text-sm font-medium text-gray-700 mt-1">
                    ₦{order.total.toLocaleString()} · {order.items.length} item
                    {order.items.length !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{paymentLabel(order)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
