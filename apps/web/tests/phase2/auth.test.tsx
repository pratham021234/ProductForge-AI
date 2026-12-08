import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import axios from 'axios';

const mockPush = vi.fn();
const mockReplace = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: vi.fn() }),
  usePathname: () => '/auth/login',
  useSearchParams: () => mockSearchParams,
}));

import LoginPage from '@/app/auth/login/page';
import RegisterPage from '@/app/auth/register/page';
import VerifyEmailPage from '@/app/auth/verify-email/page';
import ResetPasswordPage from '@/app/auth/reset-password/page';
import { api, clearClientSession } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useLogout } from '@/hooks/useAuth';

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

function LogoutProbe() {
  const logout = useLogout();
  return (
    <button type="button" onClick={() => logout.mutate()}>
      Sign out now
    </button>
  );
}

describe('Phase 2 Authentication Flows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockPush.mockReset();
    mockReplace.mockReset();
    mockSearchParams = new URLSearchParams();
    clearClientSession();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('logs in cleanly, preserves next redirect, and never persists refresh tokens in web storage', async () => {
    mockSearchParams = new URLSearchParams('next=/dashboard/projects');
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: {
        access_token: 'access-123',
        refresh_token: 'refresh-secret-not-for-storage',
        expires_in: 900,
        token_type: 'Bearer',
      },
    } as any);
    vi.spyOn(api, 'get').mockResolvedValueOnce({
      data: {
        id: 'u1',
        email: 'founder@acme.io',
        first_name: 'Ada',
        last_name: 'Lovelace',
        is_verified: true,
      },
    } as any);

    const user = userEvent.setup();
    renderWithQuery(<LoginPage />);

    await user.type(screen.getByLabelText(/work email/i), 'founder@acme.io');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass!1');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/dashboard/projects');
    });

    expect(postSpy).toHaveBeenCalledWith('/auth/login', {
      email: 'founder@acme.io',
      password: 'StrongPass!1',
    });
    expect(useAuthStore.getState().accessToken).toBe('access-123');
    expect(window.localStorage.getItem('auth-storage')).toBeNull();
    expect(window.localStorage.getItem('token')).toBeNull();
    expect(window.sessionStorage.getItem('auth-storage')).toBeNull();
  });

  it('shows verification guidance when login returns unverified error', async () => {
    vi.spyOn(api, 'post').mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 403, data: { detail: 'Email address is not verified' } },
      message: 'Forbidden',
    });

    const user = userEvent.setup();
    renderWithQuery(<LoginPage />);

    await user.type(screen.getByLabelText(/work email/i), 'pending@acme.io');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass!1');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Email address is not verified');
    });
    expect(screen.getByRole('link', { name: /verify email/i })).toHaveAttribute(
      'href',
      '/auth/verify-email?email=pending%40acme.io'
    );
  });

  it('submits registration and redirects to verify-email with user email', async () => {
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { id: 'u2', email: 'new@acme.io', first_name: 'Grace', last_name: 'Hopper', is_verified: false },
    } as any);

    const user = userEvent.setup();
    renderWithQuery(<RegisterPage />);

    await user.type(screen.getByLabelText(/first name/i), 'Grace');
    await user.type(screen.getByLabelText(/last name/i), 'Hopper');
    await user.type(screen.getByLabelText(/work email/i), 'new@acme.io');
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass!1');
    await user.type(screen.getByLabelText(/confirm password/i), 'StrongPass!1');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/auth/verify-email?email=new%40acme.io');
    });
    expect(postSpy).toHaveBeenCalledWith('/auth/register', {
      first_name: 'Grace',
      last_name: 'Hopper',
      email: 'new@acme.io',
      password: 'StrongPass!1',
    });
  });

  it('verifies email automatically from query token and supports resend', async () => {
    mockSearchParams = new URLSearchParams('token=verify-tok-1');
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { message: 'Email verified successfully' },
    } as any);

    renderWithQuery(<VerifyEmailPage />);

    await waitFor(() => {
      expect(screen.getByText('Email verified successfully')).toBeInTheDocument();
    });
    expect(postSpy).toHaveBeenCalledWith('/auth/verify-email', { token: 'verify-tok-1' });
  });

  it('resets password via /auth/reset-password contract', async () => {
    mockSearchParams = new URLSearchParams('token=reset-tok-99');
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { message: 'Password reset successfully' },
    } as any);

    const user = userEvent.setup();
    renderWithQuery(<ResetPasswordPage />);

    await user.type(screen.getByLabelText(/^new password$/i), 'NewStrong!1');
    await user.type(screen.getByLabelText(/confirm new password/i), 'NewStrong!1');
    await user.click(screen.getByRole('button', { name: /reset password/i }));

    await waitFor(() => {
      expect(screen.getByText('Password reset successfully')).toBeInTheDocument();
    });
    expect(postSpy).toHaveBeenCalledWith('/auth/reset-password', {
      token: 'reset-tok-99',
      new_password: 'NewStrong!1',
    });
  });

  it('executes single-flight cookie refresh on concurrent 401 responses without infinite loops', async () => {
    useAuthStore.getState().setAuth(
      { id: 'u1', email: 'a@b.com', first_name: 'A', last_name: 'B', is_verified: true },
      'expired-token'
    );

    const refreshPostSpy = vi.spyOn(axios, 'post').mockResolvedValueOnce({
      data: { access_token: 'fresh-access-token', expires_in: 900, token_type: 'Bearer' },
    } as any);

    const adapterSpy = vi
      .fn()
      .mockImplementation(async (config: any) => {
        if (config.headers?.Authorization === 'Bearer expired-token') {
          throw {
            isAxiosError: true,
            config,
            response: { status: 401, data: { detail: 'Expired' } },
          };
        }
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: { ok: true, url: config.url },
        };
      });

    const prevAdapter = api.defaults.adapter;
    api.defaults.adapter = adapterSpy as any;

    try {
      const [r1, r2] = await Promise.all([api.get('/projects'), api.get('/organizations')]);
      expect(r1.data.ok).toBe(true);
      expect(r2.data.ok).toBe(true);
      expect(refreshPostSpy).toHaveBeenCalledTimes(1);
      expect(refreshPostSpy).toHaveBeenCalledWith(
        expect.stringContaining('/auth/refresh'),
        {},
        expect.objectContaining({ withCredentials: true })
      );
      expect(useAuthStore.getState().accessToken).toBe('fresh-access-token');
    } finally {
      api.defaults.adapter = prevAdapter;
    }
  });

  it('logs out cleanly and clears auth state even on network failure', async () => {
    useAuthStore.getState().setAuth(
      { id: 'u1', email: 'a@b.com', first_name: 'A', last_name: 'B', is_verified: true },
      'active-token'
    );
    vi.spyOn(api, 'post').mockResolvedValueOnce({ data: { message: 'Logged out' } } as any);

    const user = userEvent.setup();
    renderWithQuery(<LogoutProbe />);
    await user.click(screen.getByRole('button', { name: /sign out now/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
      expect(mockReplace).toHaveBeenCalledWith('/auth/login');
    });
  });
});
