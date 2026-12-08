'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { useLogin } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/api';

function LoginFormContent() {
  const searchParams = useSearchParams();
  const nextPath = searchParams?.get('next');
  const registered = searchParams?.get('registered') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);

  const loginMutation = useLogin(nextPath);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNeedsVerification(false);
    loginMutation.mutate(
      { email: email.trim(), password },
      {
        onError: (err) => {
          const msg = getApiErrorMessage(err, 'Login failed. Please check your credentials.');
          setError(msg);
          if (msg.toLowerCase().includes('not verified')) {
            setNeedsVerification(true);
          }
        },
      }
    );
  };

  return (
    <AuthShell
      title="Sign in to your workspace"
      subtitle="Access your product strategy, architecture blueprints, and AI workflows."
      footer={
        <span>
          New to ProductForge AI?{' '}
          <Link
            href={nextPath ? `/auth/register?next=${encodeURIComponent(nextPath)}` : '/auth/register'}
            className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
          >
            Create an account
          </Link>
        </span>
      }
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {registered && !error && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-900 p-3 text-xs text-emerald-800 dark:text-emerald-300">
            Account verified. Sign in with your email and password to continue.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300 space-y-2"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {needsVerification && (
              <div>
                <Link
                  href={`/auth/verify-email${email ? `?email=${encodeURIComponent(email)}` : ''}`}
                  className="font-semibold underline hover:text-rose-900 dark:hover:text-rose-200"
                >
                  Verify email or resend verification link &rarr;
                </Link>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Work email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="founder@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loginMutation.isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50 transition-colors"
        >
          {loginMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{loginMutation.isPending ? 'Signing in...' : 'Sign in'}</span>
        </button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">Loading...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
