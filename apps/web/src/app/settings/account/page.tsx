'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProfile, useDeleteAccount } from '@/hooks/useUser';
import { useAuthStore } from '@/stores/auth';
import { api, clearClientSession, getApiErrorMessage } from '@/lib/api';
import { AlertTriangle, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountPage() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const authUser = useAuthStore((state) => state.user);
  const deleteAccount = useDeleteAccount();
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const handleExport = async () => {
    try {
      const { data } = await api.get('/users/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `productforge_export_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Account export downloaded');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to export account data'));
    }
  };

  const handleDelete = () => {
    if (deleteConfirm !== 'DELETE') return;
    deleteAccount.mutate(undefined, {
      onSuccess: () => {
        clearClientSession();
        router.replace('/auth/login');
      },
      onError: (err) => {
        toast.error(getApiErrorMessage(err, 'Failed to delete account'));
      },
    });
  };

  const isVerified = Boolean(authUser?.is_verified);

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Account Overview</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account status, personal data export, and deletion.
        </p>
      </div>

      <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
        <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">User ID</dt>
          <dd className="mt-1 text-sm text-slate-900 dark:text-slate-200 sm:col-span-2 sm:mt-0 font-mono text-xs">
            {profile?.id || authUser?.id}
          </dd>
        </div>
        <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Email address</dt>
          <dd className="mt-1 text-sm text-slate-900 dark:text-slate-200 sm:col-span-2 sm:mt-0 flex items-center gap-3">
            <span>{profile?.email || authUser?.email}</span>
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border ${
                isVerified
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900'
                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900'
              }`}
            >
              {isVerified ? 'Verified' : 'Unverified'}
            </span>
          </dd>
        </div>
        <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Member Since</dt>
          <dd className="mt-1 text-sm text-slate-900 dark:text-slate-200 sm:col-span-2 sm:mt-0">
            {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}
          </dd>
        </div>
      </dl>

      <div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">Export Account Data</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Download a JSON snapshot of your profile and notification preferences.
        </p>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <Download className="mr-1.5 h-4 w-4 text-slate-400" /> Export JSON
        </button>
      </div>

      <div className="border-t border-rose-200 dark:border-rose-900/60 pt-6">
        <h3 className="text-base font-semibold text-rose-600 dark:text-rose-400 flex items-center mb-2">
          <AlertTriangle className="mr-2 h-4 w-4" /> Danger Zone
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Schedule deletion of your account and revoke all sessions. Type <strong>DELETE</strong> to confirm.
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text"
            aria-label="Type DELETE to confirm account deletion"
            placeholder="Type DELETE"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            className="block w-48 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
          <button
            type="button"
            disabled={deleteConfirm !== 'DELETE' || deleteAccount.isPending}
            onClick={handleDelete}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {deleteAccount.isPending ? 'Deleting...' : 'Delete Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
