'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/auth/logo';
import Link from 'next/link';
import { ordersAPI, Order } from '@/lib/api/orders';

function OrderDetailContent() {
  const params = useParams();
  const id = params?.id as string | undefined;
  const { user, signout } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    ordersAPI
      .getById(id)
      .then((data) => {
        if (!cancelled) setOrder(data);
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load order');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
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

  const trackUrl =
    order?.trackingNumber && order?.carrier
      ? `https://www.google.com/search?q=${encodeURIComponent(order.carrier + ' track ' + order.trackingNumber)}`
      : null;

  const paymentStatus = order?.paymentStatus ?? 'PAID';
  const paymentMethod = order?.paymentMethod ?? 'WALLET';
  const paymentMethodLabel =
    paymentMethod === 'WALLET' ? 'Wallet' : paymentMethod === 'CARD' ? 'Card' : 'Other';
  const paymentLabel =
    paymentStatus === 'PAID' ? `Paid · ${paymentMethodLabel}` : 'Payment pending';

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
              <Link href="/cart" className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors">
                Cart
              </Link>
              <Link href="/wallet" className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors">
                Wallet
              </Link>
              <Link href="/dashboard" className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors">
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
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600" />
          </div>
        ) : error || !order ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <p className="text-lg text-gray-700">{error ?? 'Order not found'}</p>
            <Link
              href="/orders"
              className="inline-block mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all shadow-md"
            >
              Back to orders
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <Link
                href="/orders"
                className="text-sm font-medium text-purple-600 hover:text-purple-700"
              >
                ← Back to orders
              </Link>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <h1 className="text-xl font-bold text-gray-900">
                  #{order.id.slice(-8).toUpperCase()}
                </h1>
                <span
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${statusColor(order.status)}`}
                >
                  {order.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-2">{formatDate(order.createdAt)}</p>
              {order.trackingNumber && (
                <p className="text-sm text-gray-600 mt-2">
                  Tracking: {order.trackingNumber}
                  {order.carrier && ` · ${order.carrier}`}
                </p>
              )}
              {trackUrl && (
                <a
                  href={trackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-3 text-sm font-semibold text-purple-600 hover:text-purple-700"
                >
                  Track shipment →
                </a>
              )}
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                <span className="text-sm text-gray-500">Payment</span>
                <span className="text-sm font-semibold text-gray-900">{paymentLabel}</span>
              </div>
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-3">Items</h2>
            <ul className="space-y-3 mb-6">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4"
                >
                  {item.product.image ? (
                    <img
                      src={item.product.image}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover bg-gray-100"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-2xl">
                      —
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/marketplace?product=${item.product.slug}`}
                      className="font-semibold text-gray-900 hover:text-purple-600 line-clamp-2"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Qty: {item.quantity} × ₦{item.priceAtOrder.toLocaleString()}
                    </p>
                    <p className="text-sm font-semibold text-gray-700 mt-1">
                      ₦{(item.quantity * item.priceAtOrder).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="bg-white rounded-xl border border-gray-200 p-4 flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-xl font-bold text-gray-900">
                ₦{order.total.toLocaleString()}
              </span>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <ProtectedRoute>
      <OrderDetailContent />
    </ProtectedRoute>
  );
}
