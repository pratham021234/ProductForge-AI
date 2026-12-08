'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { WorkspaceSwitcher } from '@/components/WorkspaceSwitcher';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useProjects } from '@/hooks/useProjects';
import {
  extractProjectIdFromPath,
  getNavigationSections,
  isNavItemActive,
} from '@/lib/navigation';

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isCollapsed = useUIStore((state) => state.isSidebarCollapsed);
  const toggleCollapsed = useUIStore((state) => state.toggleSidebarCollapsed);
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

  return (
    <aside
      aria-label="Primary sidebar navigation"
      className="flex h-full grow flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-150"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <span className="h-8 w-8 shrink-0 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-white tracking-tight">
            PF
          </span>
          {!isCollapsed && (
            <span className="font-semibold text-slate-900 dark:text-white tracking-tight text-sm truncate">
              ProductForge AI
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      {!isCollapsed && (
        <div className="px-3 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 px-1 mb-1.5">
            Workspace
          </div>
          <WorkspaceSwitcher compact />
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            {!isCollapsed && (
              <div className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {section.title}
              </div>
            )}
            <ul role="list" className="space-y-0.5">
              {section.items.map((item) => {
                const active = isNavItemActive(pathname, item);
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      title={isCollapsed ? item.name : undefined}
                      className={`group flex items-center gap-x-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                      {!isCollapsed && <span className="truncate">{item.name}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
