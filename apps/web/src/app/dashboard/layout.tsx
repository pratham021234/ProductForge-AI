'use client';

import React, { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CommandMenu } from '@/components/layout/CommandMenu';
import { AuthGuard } from '@/components/AuthGuard';
import { AppProviders } from '@/providers/AppProviders';
import { MobileNavSheet } from '@/components/layout/MobileNavSheet';
import { ErrorBoundary } from '@/components/ui/error/ErrorBoundary';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <AppProviders>
      <AuthGuard>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
          <CommandMenu />
          
          {/* Mobile Navigation Drawer */}
          <MobileNavSheet
            isOpen={isMobileNavOpen}
            onClose={() => setIsMobileNavOpen(false)}
          />

          {/* Desktop Fixed Sidebar */}
          <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
            <Sidebar />
          </div>

          <div className="lg:pl-72 flex flex-col min-h-screen">
            <Header onOpenMobileNav={() => setIsMobileNavOpen(true)} />
            <main id="main-content" className="flex-1 py-8 focus:outline-hidden">
              <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
                <ErrorBoundary fallbackTitle="Dashboard Workspace Error" fallbackMessage="An issue occurred while loading this dashboard view.">
                  {children}
                </ErrorBoundary>
              </div>
            </main>
          </div>
        </div>
      </AuthGuard>
    </AppProviders>
  );
}
