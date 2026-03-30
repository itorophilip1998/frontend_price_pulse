'use client';

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/lib/auth/api';
import { tokenStorage } from '@/lib/auth/storage';
import { AuthContextType, User, SignupData, SigninData } from '@/lib/auth/types';
import toast from 'react-hot-toast';

export const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is already authenticated
    const storedUser = tokenStorage.getUser();
    const accessToken = tokenStorage.getAccessToken();

    if (storedUser && accessToken) {
      setUser(storedUser);
      // Verify token is still valid by fetching current user
      authAPI
        .getCurrentUser()
        .then((currentUser) => {
          setUser(currentUser);
          tokenStorage.setUser(currentUser);
        })
        .catch(() => {
          // Token invalid, clear storage
          tokenStorage.clearTokens();
          setUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, []);

  const signup = useCallback(
    async (data: SignupData) => {
      try {
        const response = await authAPI.signup(data);
        // Signup doesn't return tokens, user needs to verify email
        toast.success(response.message || 'Account created! Please check your email to verify.');
        // Pass email to verify-email page
        router.push(`/auth/verify-email?email=${encodeURIComponent(data.email)}`);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to create account';
        toast.error(message);
        throw error;
      }
    },
    [router],
  );

  const signin = useCallback(
    async (data: SigninData) => {
      try {
        const response = await authAPI.signin(data);
        tokenStorage.setTokens(response.accessToken, response.refreshToken);
        tokenStorage.setUser(response.user);
        setUser(response.user);
        toast.success('Signed in successfully!');
        // Defer redirect so React commits state before dashboard reads context
        setTimeout(() => router.push('/dashboard'), 0);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to sign in';
        toast.error(message);
        throw error;
      }
    },
    [router],
  );

  const signout = useCallback(async () => {
    try {
      const refreshToken = tokenStorage.getRefreshToken();
      if (refreshToken) {
        await authAPI.logout(refreshToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenStorage.clearTokens();
      setUser(null);
      router.push('/auth/signin');
      toast.success('Signed out successfully');
    }
  }, [router]);

  const refreshToken = useCallback(async () => {
    try {
      const refreshTokenValue = tokenStorage.getRefreshToken();
      if (!refreshTokenValue) {
        throw new Error('No refresh token');
      }

      const response = await authAPI.refreshToken();
      tokenStorage.setTokens(response.accessToken, response.refreshToken);
    } catch (error) {
      tokenStorage.clearTokens();
      setUser(null);
      router.push('/auth/signin');
    }
  }, [router]);

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    signup,
    signin,
    signout,
    refreshToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

