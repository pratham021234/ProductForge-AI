'use client';

import { useState } from 'react';
import { useChangePassword } from '@/hooks/useUser';
import { useRevokeSession, useSessions } from '@/hooks/useAuth';
import { getApiErrorMessage } from '@/lib/api';
import { Laptop, ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SecurityPage() {
  const changePassword = useChangePassword();
  const { data: sessions, isLoading: sessionsLoading } = useSessions();
  const revokeSession = useRevokeSession();

  const [pwdForm, setPwdForm] = useState({ current_password: '', new_password: '', confirm: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const calculateStrength = (pwd: string) => {
    if (pwd.length === 0) return { label: '', color: 'bg-slate-200', width: 'w-0' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score < 2) return { label: 'Weak', color: 'bg-rose-500', width: 'w-1/3' };
    if (score === 2 || score === 3) return { label: 'Medium', color: 'bg-amber-500', width: 'w-2/3' };
    return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
  };

  const strength = calculateStrength(pwdForm.new_password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (pwdForm.new_password !== pwdForm.confirm) {
      setError('Passwords do not match');
      return;
    }

    changePassword.mutate(
      { current_password: pwdForm.current_password, new_password: pwdForm.new_password },
      {
        onSuccess: () => {
          setSuccess('Password updated successfully. Previous sessions have been revoked.');
          setPwdForm({ current_password: '', new_password: '', confirm: '' });
          toast.success('Password updated');
        },
        onError: (err) => setError(getApiErrorMessage(err, 'Failed to update password')),
      }
    );
  };

  const handleRevokeSession = (sessionId: string) => {
    revokeSession.mutate(sessionId, {
      onSuccess: () => toast.success('Session revoked'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Unable to revoke session')),
    });
  };

  return (
    <div className="space-y-10 max-w-2xl">
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Security Settings</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Update your password and manage active sign-in sessions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <div className="bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 p-3 rounded-lg text-xs">{error}</div>}
        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 p-3 rounded-lg text-xs flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div>
          <label htmlFor="current_password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Current Password
          </label>
          <input
            id="current_password"
            required
            type="password"
            value={pwdForm.current_password}
            onChange={(e) => setPwdForm({ ...pwdForm, current_password: e.target.value })}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="new_password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            New Password
          </label>
          <input
            id="new_password"
            required
            type="password"
            value={pwdForm.new_password}
            onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
          {pwdForm.new_password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full transition-all ${strength.color} ${strength.width}`} />
              </div>
              <span className="text-xs text-slate-500 w-14 text-right">{strength.label}</span>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="confirm_password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Confirm Password
          </label>
          <input
            id="confirm_password"
            required
            type="password"
            value={pwdForm.confirm}
            onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={changePassword.isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {changePassword.isPending ? 'Updating...' : 'Change Password'}
          </button>
        </div>
      </form>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-8 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Active Sessions</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Revoke unrecognized devices or stale sessions.
          </p>
        </div>

        {sessionsLoading ? (
          <p className="text-xs text-slate-500">Loading active sessions...</p>
        ) : !sessions || sessions.length === 0 ? (
          <p className="text-xs text-slate-500">No active sessions returned.</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
            {sessions.map((session) => (
              <li key={session.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-start gap-3 min-w-0">
                  <Laptop className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                      {session.user_agent || 'Browser session'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      IP: {session.ip_address || 'Unknown'} · Created{' '}
                      {new Date(session.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevokeSession(session.id)}
                  disabled={revokeSession.isPending}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Revoke</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
