'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { OrgSettingsTabs } from '@/components/organizations/OrgSettingsTabs';
import {
  useDeleteOrganization,
  useLeaveOrganization,
  useOrganization,
  useUpdateOrganization,
} from '@/hooks/useWorkspace';
import { useAuthStore } from '@/stores/auth';
import { getApiErrorMessage } from '@/lib/api';
import { toast } from 'sonner';

export default function OrganizationSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const orgId = String(params?.orgId || '');
  const user = useAuthStore((state) => state.user);

  const { data: org, isLoading, error } = useOrganization(orgId);
  const updateOrg = useUpdateOrganization(orgId);
  const deleteOrg = useDeleteOrganization(orgId);
  const leaveOrg = useLeaveOrganization(orgId);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (org) {
      setName(org.name || '');
      setDescription(org.description || '');
    }
  }, [org]);

  const isOwner = Boolean(org && user && org.owner_id === user.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrg.mutate(
      { name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: () => toast.success('Organization settings saved'),
        onError: (err) => toast.error(getApiErrorMessage(err, 'Failed to update organization')),
      }
    );
  };

  const handleDelete = () => {
    deleteOrg.mutate(undefined, {
      onSuccess: () => {
        toast.success('Organization deleted');
        router.replace('/organizations');
      },
      onError: (err) => toast.error(getApiErrorMessage(err, 'Unable to delete organization')),
    });
  };

  const handleLeave = () => {
    leaveOrg.mutate(undefined, {
      onSuccess: () => {
        toast.success('Left organization');
        router.replace('/organizations');
      },
      onError: (err) => toast.error(getApiErrorMessage(err, 'Unable to leave organization')),
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <OrgSettingsTabs orgId={orgId} />

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading organization details...</p>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-4 text-xs text-rose-700 dark:text-rose-300">
          {getApiErrorMessage(error, 'Unable to load organization settings.')}
        </div>
      ) : (
        <div className="space-y-8">
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">General Profile</h2>
              <Link
                href={`/organizations/${orgId}/settings/members`}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                Manage members &rarr;
              </Link>
            </div>

            <div>
              <label htmlFor="org_name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Organization Name
              </label>
              <input
                id="org_name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="org_desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Description
              </label>
              <textarea
                id="org_desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updateOrg.isPending}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {updateOrg.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-semibold text-rose-600 dark:text-rose-400">Danger Zone</h2>
            {isOwner ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Delete this organization and all projects scoped under it.
                </p>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleteOrg.isPending}
                  className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-50 shrink-0"
                >
                  {deleteOrg.isPending ? 'Deleting...' : 'Delete Organization'}
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Leave this organization workspace.
                </p>
                <button
                  type="button"
                  onClick={handleLeave}
                  disabled={leaveOrg.isPending}
                  className="rounded-lg border border-rose-300 dark:border-rose-800 px-4 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 shrink-0"
                >
                  {leaveOrg.isPending ? 'Leaving...' : 'Leave Organization'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
