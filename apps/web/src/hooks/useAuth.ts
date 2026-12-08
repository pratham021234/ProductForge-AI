'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api, clearClientSession } from '../lib/api';
import { useAuthStore, User } from '../stores/auth';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface SessionInfo {
  id: string;
  ip_address: string | null;
  user_agent: string | null;
  last_activity_at: string | null;
  created_at: string;
}

export function getSafeRedirectPath(nextPath?: string | null, fallback = '/dashboard'): string {
  if (!nextPath) return fallback;
  if (!nextPath.startsWith('/') || nextPath.startsWith('//') || nextPath.startsWith('/\\')) {
    return fallback;
  }
  return nextPath;
}

export const useLogin = (nextPath?: string | null) => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (credentials: LoginPayload) => {
      const { data } = await api.post<TokenResponse>('/auth/login', credentials);
      const { data: user } = await api.get<User>('/auth/me', {
        headers: { Authorization: `Bearer ${data.access_token}` },
      });
      return { token: data, user };
    },
    onSuccess: ({ token, user }) => {
      setAuth(user, token.access_token);
      queryClient.invalidateQueries({ queryKey: ['organizations'] });
      router.replace(getSafeRedirectPath(nextPath, '/dashboard'));
    },
  });
};

export const useRegister = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (userData: RegisterPayload) => {
      const { data } = await api.post<User>('/auth/register', userData);
      return data;
    },
    onSuccess: (user) => {
      router.push(`/auth/verify-email?email=${encodeURIComponent(user.email)}`);
    },
  });
};

export const useVerifyEmail = () => {
  return useMutation({
    mutationFn: async (token: string) => {
      const { data } = await api.post<{ message: string }>('/auth/verify-email', { token });
      return data;
    },
  });
};

export const useResendVerification = () => {
  return useMutation({
    mutationFn: async (email: string) => {
      const { data } = await api.post<{ message: string; email_dispatched: boolean }>(
        '/auth/resend-verification',
        { email }
      );
      return data;
    },
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: async (email: string) => {
      const { data } = await api.post<{ message: string; email_dispatched: boolean }>(
        '/auth/forgot-password',
        { email }
      );
      return data;
    },
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: async (payload: { token: string; new_password: string }) => {
      const { data } = await api.post<{ message: string }>('/auth/reset-password', payload);
      return data;
    },
  });
};

export const useSessions = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery({
    queryKey: ['auth', 'sessions'],
    queryFn: async () => {
      const { data } = await api.get<SessionInfo[]>('/auth/sessions');
      return data;
    },
    enabled: !!accessToken,
  });
};

export const useRevokeSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const { data } = await api.delete<{ message: string }>(`/auth/sessions/${sessionId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'sessions'] });
    },
  });
};

export const useLogout = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      try {
        await api.post('/auth/logout', {});
      } catch {
        // Proceed with local session teardown even if access token already expired
      }
    },
    onSettled: () => {
      clearClientSession();
      router.replace('/auth/login');
    },
  });
};
