'use client';

import Link from 'next/link';
import { Plus, Building2, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';

export default function OrganizationsPage() {
  const { organizations, activeWorkspaceId, isLoading, isError, switchWorkspace } = useWorkspace();

  if (isLoading && organizations.length === 0) {
    return <div className="py-8 text-sm text-slate-500">Loading organizations...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Organizations
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Switch your active tenant workspace or create a new organization.
          </p>
        </div>
        <Link
          href="/organizations/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Organization</span>
        </Link>
      </div>

      {isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
          Failed to refresh organization memberships.
        </div>
      )}

      {organizations.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-3">
          <Building2 className="h-8 w-8 mx-auto text-slate-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">No organizations</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Get started by creating an organization workspace for your team.
          </p>
          <div className="pt-2">
            <Link
              href="/organizations/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" /> Create Organization
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {organizations.map((org) => {
            const isActive = org.id === activeWorkspaceId;
            return (
              <div
                key={org.id}
                className={`bg-white dark:bg-slate-900 rounded-xl border p-6 shadow-sm flex flex-col justify-between gap-4 transition-colors ${
                  isActive
                    ? 'border-blue-500 ring-1 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">{org.name}</h2>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                        <CheckCircle2 className="h-3 w-3" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {org.description || 'No description provided.'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    href={`/organizations/${org.id}/settings`}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Manage Settings &rarr;
                  </Link>
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => switchWorkspace(org.id)}
                      className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      Switch to workspace
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
