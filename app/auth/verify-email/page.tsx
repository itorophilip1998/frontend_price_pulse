'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { authAPI } from '@/lib/auth/api';
import { tokenStorage } from '@/lib/auth/storage';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { OTPInput } from '@/components/auth/otp-input';
import { Logo } from '@/components/auth/logo';

// Verification token expiration time (5 minutes in milliseconds)
const VERIFICATION_EXPIRY_MINUTES = 5;
const VERIFICATION_EXPIRY_MS = VERIFICATION_EXPIRY_MINUTES * 60 * 1000;

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpKey, setOtpKey] = useState(0); // Key to force OTP input reset

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    const emailParam = searchParams.get('email');
    
    if (tokenParam) {
      setToken(tokenParam);
      handleVerify(tokenParam);
    }
    
    if (emailParam) {
      setEmail(emailParam);
    }
    
    // Start countdown from 5 minutes if not already set
    if (timeRemaining === null) {
      setTimeRemaining(VERIFICATION_EXPIRY_MS);
    }
  }, [searchParams]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0 || isExpired) {
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 0) {
          setIsExpired(true);
          return 0;
        }
        const remaining = prev - 1000;
        if (remaining <= 0) {
          setIsExpired(true);
          return 0;
        }
        return remaining;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining, isExpired]);

  const formatTime = (ms: number): string => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  const handleOTPComplete = (otp: string) => {
    setToken(otp);
    handleVerify(otp);
  };

  const handleVerify = async (verifyToken: string) => {
    // Validate OTP format
    if (!verifyToken || verifyToken.length !== 6) {
      toast.error('Please enter the complete 6-digit verification code');
      return;
    }

    // Validate numeric only
    if (!/^\d{6}$/.test(verifyToken)) {
      toast.error('Verification code must contain only numbers');
      return;
    }

    if (isExpired) {
      toast.error('This verification code has expired. Please request a new one.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await authAPI.verifyEmail(verifyToken);

      // Auto-login if tokens are provided
      if (response.accessToken && response.refreshToken && response.user) {
        tokenStorage.setTokens(response.accessToken, response.refreshToken);
        tokenStorage.setUser(response.user);
        toast.success('Email verified successfully! Logging you in...');
        
        // Small delay for toast to show, then navigate
        setTimeout(() => {
          router.push('/dashboard');
        }, 500);
      } else {
        toast.success('Email verified successfully!');
        setTimeout(() => {
          router.push('/auth/signin');
        }, 1500);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to verify email';
      toast.error(errorMessage);

      // Clear OTP on error
      if (errorMessage.includes('expired') || errorMessage.includes('Invalid')) {
        setIsExpired(true);
        setToken('');
        setOtpKey((prev) => prev + 1);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    // Validate email
    if (!email) {
      toast.error('Email address is required to resend verification code. Please sign up again.');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Invalid email address format');
      return;
    }

    if (resendCooldown > 0) {
      toast.error(`Please wait ${resendCooldown} seconds before requesting a new code.`);
      return;
    }

    setIsResending(true);
    try {
      const response = await authAPI.resendVerificationEmail(email);

      // Clear the OTP input so user can enter the new code
      setToken('');
      setOtpKey((prev) => prev + 1);

      // Reset timer to exactly 5 minutes
      if (response.verificationExpiresAt) {
        setTimeRemaining(VERIFICATION_EXPIRY_MS);
      } else {
        setTimeRemaining(VERIFICATION_EXPIRY_MS);
      }
      setIsExpired(false);

      // Set cooldown (30 seconds)
      setResendCooldown(30);
      const cooldownInterval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(cooldownInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      toast.success('A new verification code has been sent to your email');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to resend verification code. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-8">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <Logo />
        </div>
        <div>
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gradient-to-br from-purple-100 to-indigo-100 mb-6">
            <span className="text-3xl">✉️</span>
          </div>
          <h2 className="text-4xl font-extrabold gradient-text">Verify Your Email</h2>
          <p className="mt-2 text-base text-gray-600 px-2">
            We've sent a 6-digit verification code to your email address. Please enter it below to verify your account.
          </p>
        </div>

        {/* OTP Input */}
        <div className="mt-8">
          <OTPInput
            key={otpKey}
            length={6}
            onComplete={handleOTPComplete}
            disabled={isVerifying || isExpired}
            autoFocus={true}
          />
        </div>

        {/* Timer */}
        {timeRemaining !== null && !isExpired && (
          <div className="mt-4">
            <p className="text-sm text-gray-600">
              Code expires in: <span className="font-semibold text-purple-600">{formatTime(timeRemaining)}</span>
            </p>
          </div>
        )}

        {/* Expired Message */}
        {isExpired && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-sm font-semibold text-red-800">Token Expired</p>
            <p className="text-sm text-red-600 mt-1">This verification code has expired. Please request a new one.</p>
          </div>
        )}

        {/* Resend Button */}
        <div className="mt-6">
          <button
            onClick={handleResend}
            disabled={isResending || resendCooldown > 0}
            className="text-base font-medium gradient-text hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {isResending
              ? 'Sending...'
              : resendCooldown > 0
                ? `Resend code in ${resendCooldown}s`
                : 'Resend Code'}
          </button>
        </div>

        {/* Email Hint */}
        {email && (
          <div className="mt-4">
            <p className="text-sm text-gray-500">
              Code sent to: <span className="font-medium text-gray-700">{email}</span>
            </p>
          </div>
        )}

        {/* Help Text */}
        <div className="mt-6">
          <p className="text-sm text-gray-500">
            Didn't receive the code? Check your spam folder or{' '}
            <button
              onClick={handleResend}
              disabled={isResending || resendCooldown > 0}
              className="font-medium gradient-text hover:opacity-80 disabled:opacity-50"
            >
              resend
            </button>
          </p>
        </div>

        {/* Back to Sign In */}
        <div className="mt-8">
          <Link href="/auth/signin" className="text-base font-medium gradient-text hover:opacity-80">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
