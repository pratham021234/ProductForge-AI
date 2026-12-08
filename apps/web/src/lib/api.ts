import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { QueryClient } from '@tanstack/react-query';
import { useAuthStore, User } from '../stores/auth';
import { useWorkspaceStore } from '../stores/workspace';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
export const API_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, '');

export function resolveApiAssetUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_ORIGIN}${normalizedPath}`;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const SKIP_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/verify-email',
  '/auth/resend-verification',
  '/auth/forgot-password',
  '/auth/reset-password',
];

let activeQueryClient: QueryClient | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function registerQueryClient(client: QueryClient) {
  activeQueryClient = client;
}

export function clearClientSession() {
  useAuthStore.getState().logout();
  useWorkspaceStore.getState().clearWorkspace();
  if (activeQueryClient) {
    activeQueryClient.clear();
  }
}

export function getApiErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (axios.isAxiosError(error)) {
    const detail = (error.response?.data as { detail?: unknown; message?: string } | undefined)?.detail;
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const messages = detail
        .map((item) => (typeof item === 'object' && item && 'msg' in item ? String(item.msg) : String(item)))
        .filter(Boolean);
      if (messages.length > 0) return messages.join('. ');
    }
    const msg = (error.response?.data as { message?: string } | undefined)?.message;
    if (typeof msg === 'string' && msg.trim()) {
      return msg;
    }
    if (error.message) {
      return error.message;
    }
  } else if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

function shouldSkipRefresh(url?: string): boolean {
  if (!url) return false;
  return SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

function redirectToLoginWithNext() {
  if (typeof window === 'undefined') return;
  const { pathname, search } = window.location;
  if (pathname.startsWith('/auth/') || pathname.startsWith('/share/')) {
    return;
  }
  const next = `${pathname}${search}`;
  const target = next && next !== '/' ? `/auth/login?next=${encodeURIComponent(next)}` : '/auth/login';
  window.location.href = target;
}

/**
 * Single-flight cookie-backed refresh.
 * Multiple concurrent 401 responses share one in-flight POST /auth/refresh request.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const res = await axios.post<{
        access_token: string;
        expires_in: number;
        token_type: string;
      }>(`${API_URL}/auth/refresh`, {}, { withCredentials: true });

      const newAccessToken = res.data?.access_token;
      if (!newAccessToken) {
        clearClientSession();
        return null;
      }

      useAuthStore.getState().setAccessToken(newAccessToken);

      if (!useAuthStore.getState().user) {
        const meRes = await axios.get<User>(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${newAccessToken}` },
          withCredentials: true,
        });
        useAuthStore.getState().setAuth(meRes.data, newAccessToken);
      }

      return newAccessToken;
    } catch {
      clearClientSession();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function restoreSession(): Promise<boolean> {
  const state = useAuthStore.getState();
  if (state.accessToken && state.user) {
    if (state.sessionStatus !== 'authenticated') {
      state.setSessionStatus('authenticated');
    }
    return true;
  }

  state.setSessionStatus('checking');
  const token = await refreshAccessToken();
  return Boolean(token && useAuthStore.getState().user);
}

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const activeOrgId = useWorkspaceStore.getState().activeWorkspaceId;
    const url = config.url || '';
    const isAuthRoute = url.includes('/auth/');
    const isPublicRoute = url.includes('/share/');
    if (activeOrgId && !isAuthRoute && !isPublicRoute && !config.headers['X-Organization-ID']) {
      config.headers['X-Organization-ID'] = activeOrgId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    if (!originalRequest) {
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest.url)
    ) {
      originalRequest._retry = true;
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      }
      redirectToLoginWithNext();
    }

    return Promise.reject(error);
  }
);
