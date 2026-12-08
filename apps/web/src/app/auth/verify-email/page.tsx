'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, AlertCircle, Loader2, Mail } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { useResendVerification, useVerifyEmail } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/api';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams?.get('token') || '';
  const emailFromUrl = searchParams?.get('email') || '';

  const [tokenInput, setTokenInput] = useState(tokenFromUrl);
  const [resendEmail, setResendEmail] = useState(emailFromUrl);
  const [verifiedMessage, setVerifiedMessage] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [resendStatus, setResendStatus] = useState<{ message: string; dispatched: boolean } | null>(null);
  const [resendError, setResendError] = useState('');

  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerification();
  const autoAttemptedRef = useRef(false);

  useEffect(() => {
    if (tokenFromUrl && !autoAttemptedRef.current) {
      autoAttemptedRef.current = true;
      verifyMutation.mutate(tokenFromUrl, {
        onSuccess: (res) => {
          setVerifiedMessage(res.message || 'Email verified successfully.');
          setVerifyError('');
        },
        onError: (err) => {
          setVerifyError(getApiErrorMessage(err, 'Verification failed or link expired.'));
        },
      });
    }
  }, [tokenFromUrl, verifyMutation]);

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setVerifyError('');
    setVerifiedMessage('');
    verifyMutation.mutate(tokenInput.trim(), {
      onSuccess: (res) => {
        setVerifiedMessage(res.message || 'Email verified successfully.');
      },
      onError: (err) => {
        setVerifyError(getApiErrorMessage(err, 'Invalid or expired verification token.'));
      },
    });
  };

  const handleResendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;
    setResendError('');
    setResendStatus(null);
    resendMutation.mutate(resendEmail.trim(), {
      onSuccess: (res) => {
        setResendStatus({
          message: res.message,
          dispatched: res.email_dispatched,
        });
      },
      onError: (err) => {
        setResendError(getApiErrorMessage(err, 'Unable to resend verification email.'));
      },
    });
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Confirm your email address to activate your ProductForge AI account."
      footer={
        <Link href="/auth/login" className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">
          Return to sign in
        </Link>
      }
    >
      <div className="space-y-6">
        {verifiedMessage ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-900 p-4 space-y-3">
            <div className="flex items-start gap-2.5 text-sm text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-medium">{verifiedMessage}</p>
                <p className="text-xs mt-1">Your account is ready. You can now sign in.</p>
              </div>
            </div>
            <Link
              href="/auth/login?registered=1"
              className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Continue to Sign In
            </Link>
          </div>
        ) : (
          <>
            {verifyError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{verifyError}</span>
              </div>
            )}

            <form onSubmit={handleVerifySubmit} className="space-y-3">
              <div>
                <label htmlFor="token" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Verification token
                </label>
                <input
                  id="token"
                  name="token"
                  type="text"
                  required
                  placeholder="Paste verification token from your email"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
              <button
                type="submit"
                disabled={verifyMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {verifyMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{verifyMutation.isPending ? 'Verifying...' : 'Verify Email'}</span>
              </button>
            </form>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <Mail className="h-4 w-4 text-slate-400" />
                <span>Need a new verification link?</span>
              </div>

              {resendStatus && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <p>{resendStatus.message}</p>
                  {!resendStatus.dispatched && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400">
                      SMTP email delivery is not active in this environment; check the backend development outbox or configure `EMAIL_BACKEND=smtp`.
                    </p>
                  )}
                </div>
              )}

              {resendError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  {resendError}
                </div>
              )}

              <form onSubmit={handleResendSubmit} className="flex gap-2">
                <input
                  type="email"
                  required
                  aria-label="Email address for verification resend"
                  placeholder="founder@company.com"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="submit"
                  disabled={resendMutation.isPending}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50"
                >
                  {resendMutation.isPending ? 'Sending...' : 'Resend'}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
