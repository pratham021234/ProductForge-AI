'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { OrgSettingsTabs } from '@/components/organizations/OrgSettingsTabs';
import {
  useInviteMember,
  useOrganizationMembers,
  useRemoveMember,
} from '@/hooks/useWorkspace';
import { useAuthStore } from '@/stores/auth';
import { getApiErrorMessage } from '@/lib/api';
import { toast } from 'sonner';

export default function OrganizationMembersPage() {
  const params = useParams();
  const orgId = String(params?.orgId || '');
  const currentUser = useAuthStore((state) => state.user);

  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'member' | 'admin'>('member');
  const [inviteError, setInviteError] = useState('');

  const { data: members, isLoading, error } = useOrganizationMembers(orgId);
  const inviteMutation = useInviteMember(orgId);
  const removeMutation = useRemoveMember(orgId);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    inviteMutation.mutate(
      { email: email.trim(), role },
      {
        onSuccess: () => {
          toast.success(`Invitation created for ${email.trim()}`);
          setEmail('');
        },
        onError: (err) => {
          const msg = getApiErrorMessage(err, 'Failed to send invitation.');
          setInviteError(msg);
          toast.error(msg);
        },
      }
    );
  };

  const handleRemove = (memberUserId: string) => {
    removeMutation.mutate(memberUserId, {
      onSuccess: () => toast.success('Member removed from organization'),
      onError: (err) => toast.error(getApiErrorMessage(err, 'Unable to remove member')),
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <OrgSettingsTabs orgId={orgId} />

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Invite Member</h2>
        {inviteError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-3 text-xs text-rose-700 dark:text-rose-300">
            {inviteError}
          </div>
        )}
        <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <label htmlFor="invite_email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <input
              id="invite_email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@company.com"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="invite_role" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Role
            </label>
            <select
              id="invite_role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'member' | 'admin')}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={inviteMutation.isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {inviteMutation.isPending ? 'Sending...' : 'Send Invite'}
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Active Members</h2>
        </div>

        {error ? (
          <div className="p-6 text-xs text-rose-600">{getApiErrorMessage(error, 'Failed to load members.')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Member</th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-xs text-slate-500">
                      Loading members...
                    </td>
                  </tr>
                ) : (
                  members?.map((member) => {
                    const displayName = member.user
                      ? `${member.user.first_name} ${member.user.last_name}`.trim() || member.user.email
                      : member.user_id;
                    const displayEmail = member.user?.email;
                    const isSelf = currentUser?.id === member.user_id;
                    return (
                      <tr key={member.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-xs">
                          <div className="font-medium text-slate-900 dark:text-white">
                            {displayName} {isSelf && <span className="text-slate-400">(You)</span>}
                          </div>
                          {displayEmail && (
                            <div className="text-slate-500 text-[11px]">{displayEmail}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs">
                          <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 uppercase">
                            {member.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                          {new Date(member.joined_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                          {member.role !== 'owner' && !isSelf && (
                            <button
                              type="button"
                              onClick={() => handleRemove(member.user_id)}
                              disabled={removeMutation.isPending}
                              className="text-rose-600 dark:text-rose-400 hover:underline font-medium disabled:opacity-50"
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
