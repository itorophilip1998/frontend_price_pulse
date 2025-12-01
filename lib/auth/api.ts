import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from './storage';
import { AuthResponse, SignupResponse, SignupData, SigninData } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class AuthAPI {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_URL}/auth`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add access token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = tokenStorage.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    // Response interceptor to handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = tokenStorage.getRefreshToken();
            if (!refreshToken) {
              throw new Error('No refresh token');
            }

            const response = await axios.post(`${API_URL}/auth/refresh-token`, {
              refreshToken,
            });

            const { accessToken, refreshToken: newRefreshToken } = response.data;
            tokenStorage.setTokens(accessToken, newRefreshToken);

            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            tokenStorage.clearTokens();
            if (typeof window !== 'undefined') {
              window.location.href = '/auth/signin';
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      },
    );
  }

  async signup(data: SignupData): Promise<SignupResponse> {
    const response = await this.client.post('/signup', data);
    return response.data;
  }

  async signin(data: SigninData): Promise<AuthResponse> {
    const response = await this.client.post('/signin', data);
    return response.data;
  }

  async verifyEmail(token: string): Promise<{ 
    message: string; 
    accessToken?: string; 
    refreshToken?: string; 
    user?: any;
  }> {
    const response = await this.client.post('/verify-email', { token: token.trim() });
    return response.data;
  }

  async resendVerificationEmail(email: string): Promise<{ message: string; verificationExpiresAt?: string }> {
    const response = await this.client.post('/resend-verification', { email: email.trim() });
    return response.data;
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await this.client.post('/forgot-password', { email });
    return response.data;
  }

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await this.client.post('/reset-password', { token, password });
    return response.data;
  }

  async getCurrentUser(): Promise<any> {
    const response = await this.client.get('/me');
    return response.data;
  }

  async logout(refreshToken: string): Promise<{ message: string }> {
    const response = await this.client.post('/logout', { refreshToken });
    return response.data;
  }

  async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshTokenValue = tokenStorage.getRefreshToken();
    if (!refreshTokenValue) {
      throw new Error('No refresh token');
    }
    const response = await axios.post(`${API_URL}/auth/refresh-token`, {
      refreshToken: refreshTokenValue,
    });
    return response.data;
  }

  getGoogleAuthUrl(): string {
    return `${API_URL}/auth/google`;
  }
}

export const authAPI = new AuthAPI();

