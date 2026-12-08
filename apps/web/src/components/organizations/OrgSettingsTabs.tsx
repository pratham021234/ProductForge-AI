'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2 } from 'lucide-react';
import { useOrganization } from '@/hooks/useWorkspace';

export function OrgSettingsTabs({ orgId }: { orgId: string }) {
  const pathname = usePathname();
  const { data: org } = useOrganization(orgId);

  const tabs = [
    { name: 'General', href: `/organizations/${orgId}/settings` },
    { name: 'Members', href: `/organizations/${orgId}/settings/members` },
    { name: 'Billing', href: `/organizations/${orgId}/settings/billing` },
    { name: 'API Keys', href: `/organizations/${orgId}/settings/api-keys` },
    { name: 'Webhooks', href: `/organizations/${orgId}/settings/webhooks` },
    { name: 'Audit Logs', href: `/organizations/${orgId}/settings/audit-logs` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {org?.name || 'Organization'} Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage workspace membership, permissions, and organization configuration.
          </p>
        </div>
      </div>

      <nav aria-label="Organization settings tabs" className="border-b border-slate-200 dark:border-slate-800 flex gap-6 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={`pb-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                isActive
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
