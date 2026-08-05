import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, type ApiEnvelope } from './config';
import { getAccessToken, useAuthStore } from '@/store/authStore';

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  const { session, updateSession, clearAuth } = useAuthStore.getState();
  if (!session?.refreshToken) {
    clearAuth();
    return null;
  }

  try {
    const { data } = await axios.post<ApiEnvelope<{ session: { accessToken: string; refreshToken: string; accessTokenExpiresAt: string; refreshTokenExpiresAt: string; sessionId: string } }>>(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken: session.refreshToken },
    );
    updateSession(data.data.session);
    return data.data.session.accessToken;
  } catch {
    clearAuth();
    return null;
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      refreshPromise = refreshPromise ?? refreshAccessToken();
      const token = await refreshPromise.finally(() => {
        refreshPromise = null;
      });
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return apiClient(original);
      }
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export const unwrap = <T,>(response: { data: ApiEnvelope<T> }) => response.data.data;
