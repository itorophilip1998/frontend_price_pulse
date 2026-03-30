'use client';

import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/auth/logo';
import Link from 'next/link';

function DashboardContent() {
  const { user, signout } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Logo />
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/marketplace"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Marketplace
              </Link>
              <Link
                href="/orders"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Orders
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
              <span className="text-base text-gray-700">{user?.email}</span>
              <button
                onClick={signout}
                className="px-6 py-3 text-base font-semibold text-white rounded-xl gradient-primary hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 min-h-[24rem]">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold gradient-text mb-3">Welcome to PricePulse AI!</h2>
              <p className="text-lg text-gray-600">Your dashboard is ready for development.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/marketplace"
                className="px-6 py-3 rounded-xl font-semibold text-white gradient-primary hover:opacity-90 shadow-md"
              >
                Marketplace
              </Link>
              <Link
                href="/orders"
                className="px-6 py-3 rounded-xl font-semibold text-white gradient-primary hover:opacity-90 shadow-md"
              >
                Orders
              </Link>
              <Link
                href="/cart"
                className="px-6 py-3 rounded-xl font-semibold text-white gradient-primary hover:opacity-90 shadow-md"
              >
                Cart
              </Link>
              <Link
                href="/wallet"
                className="px-6 py-3 rounded-xl font-semibold text-white gradient-primary hover:opacity-90 shadow-md"
              >
                Wallet
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

