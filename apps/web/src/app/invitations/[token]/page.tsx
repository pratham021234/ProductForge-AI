'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle, Loader2, Users, XCircle } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { getApiErrorMessage, restoreSession } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useAcceptInvitation, useRejectInvitation } from '@/hooks/useWorkspace';

export default function InvitationResponsePage() {
  const params = useParams();
  const router = useRouter();
  const token = String(params?.token || '');

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  const [checkingSession, setCheckingSession] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'accepted' | 'rejected' | 'error';
    text: string;
  } | null>(null);

  const acceptMutation = useAcceptInvitation();
  const rejectMutation = useRejectInvitation();

  useEffect(() => {
    let active = true;
    async function check() {
      if (!accessToken || !user) {
        await restoreSession();
      }
      if (active) setCheckingSession(false);
    }
    check();
    return () => {
      active = false;
    };
  }, [accessToken, user]);

  const handleAccept = () => {
    setStatusMessage(null);
    acceptMutation.mutate(token, {
      onSuccess: () => {
        setStatusMessage({
          type: 'accepted',
          text: 'Invitation accepted. Redirecting to your workspace...',
        });
        setTimeout(() => router.push('/dashboard'), 1200);
      },
      onError: (err) => {
        setStatusMessage({
          type: 'error',
          text: getApiErrorMessage(err, 'This invitation is invalid, expired, or meant for another email address.'),
        });
      },
    });
  };

  const handleReject = () => {
    setStatusMessage(null);
    rejectMutation.mutate(token, {
      onSuccess: () => {
        setStatusMessage({
          type: 'rejected',
          text: 'Invitation declined.',
        });
      },
      onError: (err) => {
        setStatusMessage({
          type: 'error',
          text: getApiErrorMessage(err, 'Unable to decline this invitation.'),
        });
      },
    });
  };

  const currentNext = `/invitations/${encodeURIComponent(token)}`;

  return (
    <AuthShell
      title="Workspace Invitation"
      subtitle="Join an organization on ProductForge AI."
    >
      {checkingSession ? (
        <div className="flex items-center justify-center py-6 gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          <span>Checking session...</span>
        </div>
      ) : !user || !accessToken ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <p className="font-medium text-slate-900 dark:text-white">Sign in required</p>
            <p>Sign in with the email address that received this invitation to accept or decline it.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Link
              href={`/auth/login?next=${encodeURIComponent(currentNext)}`}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Sign in to continue
            </Link>
            <Link
              href={`/auth/register?next=${encodeURIComponent(currentNext)}`}
              className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Create account
            </Link>
          </div>
        </div>
      ) : statusMessage?.type === 'accepted' ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-900 p-4 flex items-center gap-3 text-sm text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{statusMessage.text}</span>
        </div>
      ) : statusMessage?.type === 'rejected' ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
            <XCircle className="h-5 w-5 text-slate-500 shrink-0" />
            <span>{statusMessage.text}</span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Go to Dashboard
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
            <Users className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p>
                Signed in as <strong className="text-slate-900 dark:text-white">{user.email}</strong>
              </p>
              <p>Choose whether to accept or decline this organization invitation.</p>
            </div>
          </div>

          {statusMessage?.type === 'error' && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleAccept}
              disabled={acceptMutation.isPending || rejectMutation.isPending}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {acceptMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Accept Invitation</span>
            </button>
            <button
              type="button"
              onClick={handleReject}
              disabled={acceptMutation.isPending || rejectMutation.isPending}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              {rejectMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Decline</span>
            </button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
