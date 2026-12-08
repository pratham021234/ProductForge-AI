'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Plus } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CommandMenu } from '@/components/layout/CommandMenu';
import { MobileNavSheet } from '@/components/layout/MobileNavSheet';
import { ErrorBoundary } from '@/components/ui/error/ErrorBoundary';
import { useUIStore } from '@/stores/ui';
import { useWorkspace } from '@/hooks/useWorkspace';

function NoOrganizationBanner() {
  const pathname = usePathname();
  const { hasNoOrganization } = useWorkspace();

  if (
    !hasNoOrganization ||
    pathname?.startsWith('/organizations') ||
    pathname?.startsWith('/settings')
  ) {
    return null;
  }

  return (
    <div className="mb-6 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
          <p className="font-semibold">No active organization workspace</p>
          <p className="text-amber-700 dark:text-amber-300">
            Create or join an organization to create projects, invite team members, and run product workflows.
          </p>
        </div>
      </div>
      <Link
        href="/organizations/new"
        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 shrink-0"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Create Organization</span>
      </Link>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const isSidebarCollapsed = useUIStore((state) => state.isSidebarCollapsed);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
        <CommandMenu />

        <MobileNavSheet
          isOpen={isMobileNavOpen}
          onClose={() => setIsMobileNavOpen(false)}
        />

        <div
          className={`hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:flex-col transition-all duration-150 ${
            isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
          }`}
        >
          <Sidebar />
        </div>

        <div
          className={`flex flex-col min-h-screen transition-all duration-150 ${
            isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
          }`}
        >
          <Header onOpenMobileNav={() => setIsMobileNavOpen(true)} />
          <main id="main-content" className="flex-1 py-8 focus:outline-none">
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
              <NoOrganizationBanner />
              <ErrorBoundary
                fallbackTitle="Workspace Error"
                fallbackMessage="An issue occurred while loading this view."
              >
                {children}
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
