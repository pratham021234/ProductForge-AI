'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, LogOut } from 'lucide-react';
import { ThemeSwitcher } from '@/components/ui/theme/ThemeSwitcher';
import { WorkspaceSwitcher } from '@/components/WorkspaceSwitcher';
import { useAuthStore } from '@/stores/auth';
import { useLogout } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useProjects } from '@/hooks/useProjects';
import {
  extractProjectIdFromPath,
  getNavigationSections,
  isNavItemActive,
} from '@/lib/navigation';

interface MobileNavSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNavSheet: React.FC<MobileNavSheetProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { activeWorkspaceId } = useWorkspace();
  const { data: projectsData } = useProjects({ size: 20 });

  const pathProjectId = extractProjectIdFromPath(pathname);
  const fallbackProjectId = projectsData?.items?.[0]?.id || null;
  const activeProjectId = pathProjectId || fallbackProjectId;

  const sections = getNavigationSections({
    activeProjectId,
    activeWorkspaceId,
    isPlatformAdmin: user?.platform_role === 'superadmin',
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 left-0 z-50 w-full max-w-xs bg-white dark:bg-slate-900 p-5 shadow-xl flex flex-col justify-between overflow-y-auto border-r border-slate-200 dark:border-slate-800">
        <div className="space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <Link href="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
              <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xs text-white tracking-tight">
                PF
              </div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                ProductForge AI
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <WorkspaceSwitcher compact />

          <nav aria-label="Mobile navigation links" className="space-y-5">
            {sections.map((section) => (
              <div key={section.title} className="space-y-1">
                <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {section.title}
                </div>
                <ul className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = isNavItemActive(pathname, item);
                    const Icon = item.icon;
                    return (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Appearance</span>
            <ThemeSwitcher />
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              logoutMutation.mutate();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
