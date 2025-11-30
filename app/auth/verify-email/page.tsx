'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { authAPI } from '@/lib/auth/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
      handleVerify(tokenParam);
    }
  }, [searchParams]);

  const handleVerify = async (verifyToken: string) => {
    setIsVerifying(true);
    try {
      await authAPI.verifyEmail(verifyToken);
      setIsVerified(true);
      toast.success('Email verified successfully!');
      setTimeout(() => {
        router.push('/auth/signin');
      }, 2000);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to verify email';
      toast.error(message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        {isVerified ? (
          <div>
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-green-100 to-emerald-100">
              <svg
                className="h-8 w-8 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="mt-6 text-4xl font-extrabold gradient-text">Email Verified!</h2>
            <p className="mt-2 text-base text-gray-600">
              Your email has been successfully verified. Redirecting to sign in...
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-4xl font-extrabold gradient-text">Verify Your Email</h2>
            <p className="mt-2 text-base text-gray-600">
              {token
                ? 'Verifying your email address...'
                : 'Please check your email and click the verification link, or enter your token below.'}
            </p>
            {!token && (
              <div className="mt-8 space-y-4">
                <input
                  type="text"
                  placeholder="Enter verification token"
                  className="w-full px-5 py-4 text-base border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  onChange={(e) => setToken(e.target.value)}
                />
                <button
                  onClick={() => token && handleVerify(token)}
                  disabled={!token || isVerifying}
                  className="w-full py-4 px-6 border border-transparent rounded-xl text-base font-semibold text-white gradient-primary hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-purple-300 disabled:opacity-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {isVerifying ? 'Verifying...' : 'Verify Email'}
                </button>
              </div>
            )}
            <div className="mt-6">
              <Link href="/auth/signin" className="text-base font-medium gradient-text hover:opacity-80">
                Back to sign in
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}

