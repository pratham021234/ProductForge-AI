'use client';

import React from 'react';
import { WorkspaceSwitcher } from '@/components/WorkspaceSwitcher';
import { Bell, Search, UserCircle, Menu } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { ThemeSwitcher } from '@/components/ui/theme/ThemeSwitcher';
import { useNotifications } from '@/providers/NotificationProvider';

interface HeaderProps {
  onOpenMobileNav?: () => void;
}

export function Header({ onOpenMobileNav }: HeaderProps) {
  const user = useAuthStore((state) => state.user);
  const setCommandMenuOpen = useUIStore((state) => state.setCommandMenuOpen);
  const { info } = useNotifications();

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 shadow-xs sm:gap-x-6 sm:px-6 lg:px-8">
      {/* Mobile Hamburger Menu Toggle */}
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 lg:hidden"
        aria-label="Open mobile navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="w-56 sm:w-64">
        <WorkspaceSwitcher />
      </div>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="relative flex flex-1 items-center">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>
          <button
            onClick={() => setCommandMenuOpen(true)}
            className="block h-9 w-full md:w-96 rounded-xl border-0 bg-slate-50 dark:bg-slate-800/80 py-1.5 pl-10 pr-3 text-left text-slate-500 dark:text-slate-400 ring-1 ring-inset ring-slate-300/80 dark:ring-slate-700 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-xs hover:bg-white dark:hover:bg-slate-800 transition-colors"
          >
            Search projects, reports... <kbd className="ml-2 hidden sm:inline-block text-[10px] font-mono text-slate-400">⌘K</kbd>
          </button>
        </div>

        <div className="flex items-center gap-x-3 sm:gap-x-4">
          {/* Theme Switcher */}
          <ThemeSwitcher className="hidden sm:inline-flex" />

          {/* Notification Bell */}
          <button
            type="button"
            onClick={() => info('Autonomous Agent Hub', 'All 9 agents are operational and synchronized.')}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 relative rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="System Notifications"
            aria-label="System notifications"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-600"></span>
          </button>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <div className="flex items-center gap-x-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 hidden sm:inline">
              {user?.first_name || 'Founder'} {user?.last_name || ''}
            </span>
            <UserCircle className="h-7 w-7 text-slate-400" />
          </div>
        </div>
      </div>
    </header>
  );
}
