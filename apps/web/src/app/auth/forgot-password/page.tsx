'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { useForgotPassword } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<{ message: string; dispatched: boolean } | null>(null);
  const [error, setError] = useState('');

  const forgotMutation = useForgotPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    forgotMutation.mutate(email.trim(), {
      onSuccess: (res) => {
        setResult({
          message: res.message || 'If an account matches that email, reset instructions have been issued.',
          dispatched: res.email_dispatched,
        });
      },
      onError: (err) => {
        setError(getApiErrorMessage(err, 'Unable to process password reset request.'));
      },
    });
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your account email and we will issue a single-use password reset link."
      footer={
        <Link href="/auth/login" className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">
          Back to sign in
        </Link>
      }
    >
      <div className="space-y-4">
        {result && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-900 p-4 space-y-2 text-xs text-emerald-800 dark:text-emerald-300">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>{result.message}</span>
            </div>
            {!result.dispatched && (
              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                SMTP delivery is disabled in development mode; retrieve the reset token from the development email outbox or use `/auth/reset-password` directly.
              </p>
            )}
            <div className="pt-1">
              <Link href="/auth/reset-password" className="font-medium underline">
                Have a reset token? Enter it here &rarr;
              </Link>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Account email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="founder@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <button
            type="submit"
            disabled={forgotMutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {forgotMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{forgotMutation.isPending ? 'Submitting...' : 'Send reset instructions'}</span>
          </button>
        </form>
      </div>
    </AuthShell>
  );
}
