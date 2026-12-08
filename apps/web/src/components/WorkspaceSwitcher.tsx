'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ChevronDown } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';

interface WorkspaceSwitcherProps {
  compact?: boolean;
}

export function WorkspaceSwitcher({ compact = false }: WorkspaceSwitcherProps) {
  const router = useRouter();
  const { organizations, activeWorkspaceId, isLoading, isError, switchWorkspace } = useWorkspace();

  if (isLoading && organizations.length === 0) {
    return (
      <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
    );
  }

  if (isError && organizations.length === 0) {
    return (
      <div className="text-xs text-rose-600 dark:text-rose-400 px-2 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900">
        Unable to load workspaces
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === '__create_new__') {
      router.push('/organizations/new');
      return;
    }
    if (value === '__manage_all__') {
      router.push('/organizations');
      return;
    }
    switchWorkspace(value);
  };

  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
      <select
        aria-label="Active workspace"
        value={activeWorkspaceId || ''}
        onChange={handleChange}
        className={`w-full appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-8 text-slate-900 dark:text-slate-100 font-medium focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-colors ${
          compact ? 'py-1.5 text-xs' : 'py-2 text-xs'
        }`}
      >
        {organizations.length === 0 && (
          <option value="" disabled>
            No organization yet
          </option>
        )}
        {organizations.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
        <option value="__create_new__">+ Create organization</option>
        <option value="__manage_all__">Manage organizations...</option>
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400">
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
    </div>
  );
}
