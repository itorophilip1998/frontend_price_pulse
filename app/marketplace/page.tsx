'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { useAuth } from '@/hooks/use-auth';
import { Logo } from '@/components/auth/logo';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviews: number;
  discount?: number;
  category: string;
  vendor: string;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    price: 79.99,
    originalPrice: 129.99,
    image: '🎧',
    rating: 4.5,
    reviews: 234,
    discount: 38,
    category: 'Electronics',
    vendor: 'TechStore',
  },
  {
    id: '2',
    name: 'Smart Watch Pro',
    price: 299.99,
    originalPrice: 399.99,
    image: '⌚',
    rating: 4.8,
    reviews: 567,
    discount: 25,
    category: 'Electronics',
    vendor: 'WearableTech',
  },
  {
    id: '3',
    name: 'Premium Coffee Maker',
    price: 149.99,
    originalPrice: 199.99,
    image: '☕',
    rating: 4.6,
    reviews: 189,
    discount: 25,
    category: 'Home & Kitchen',
    vendor: 'HomeEssentials',
  },
  {
    id: '4',
    name: 'Running Shoes',
    price: 89.99,
    originalPrice: 129.99,
    image: '👟',
    rating: 4.7,
    reviews: 432,
    discount: 31,
    category: 'Sports',
    vendor: 'SportZone',
  },
  {
    id: '5',
    name: 'Laptop Stand',
    price: 39.99,
    originalPrice: 59.99,
    image: '💻',
    rating: 4.4,
    reviews: 156,
    discount: 33,
    category: 'Office',
    vendor: 'WorkSpace',
  },
  {
    id: '6',
    name: 'Yoga Mat Premium',
    price: 34.99,
    originalPrice: 49.99,
    image: '🧘',
    rating: 4.9,
    reviews: 278,
    discount: 30,
    category: 'Sports',
    vendor: 'FitLife',
  },
];

function MarketplaceContent() {
  const { user, signout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Electronics', 'Home & Kitchen', 'Sports', 'Office'];

  const filteredProducts = mockProducts.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Logo />
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="text-base font-medium text-gray-700 hover:text-purple-600 transition-colors"
              >
                Dashboard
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Discover Amazing Deals
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your AI-powered shopping assistant finds the best prices across thousands of stores
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 text-base border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-3 rounded-xl font-semibold text-base transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border-2 border-gray-200 hover:border-purple-300 transition-all duration-200 overflow-hidden hover:shadow-xl cursor-pointer"
            >
              {/* Product Image */}
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 h-64 flex items-center justify-center">
                <span className="text-8xl">{product.image}</span>
              </div>

              {/* Product Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-500">{product.vendor}</p>
                  </div>
                  {product.discount && (
                    <span className="ml-2 px-3 py-1 bg-red-100 text-red-600 rounded-lg text-sm font-semibold">
                      -{product.discount}%
                    </span>
                  )}
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center">
                    <span className="text-yellow-400">★</span>
                    <span className="text-gray-700 font-semibold ml-1">{product.rating}</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-500 text-sm">{product.reviews} reviews</span>
                </div>

                {/* Price */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
                  {product.originalPrice && (
                    <span className="text-lg text-gray-400 line-through">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Action Button */}
                <button className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all duration-200 shadow-md hover:shadow-lg">
                  View Deal
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-gray-500">No products found. Try a different search.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <ProtectedRoute>
      <MarketplaceContent />
    </ProtectedRoute>
  );
}

