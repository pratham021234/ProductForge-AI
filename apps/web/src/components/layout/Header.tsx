'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Building2,
  ChevronDown,
  ChevronRight,
  FolderKanban,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  UserCircle,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { useUIStore } from '@/stores/ui';
import { useLogout } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useProject } from '@/hooks/useProjects';
import { extractProjectIdFromPath } from '@/lib/navigation';
import { resolveApiAssetUrl } from '@/lib/api';
import { ThemeSwitcher } from '@/components/ui/theme/ThemeSwitcher';

interface HeaderProps {
  onOpenMobileNav?: () => void;
}

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  new: 'New Project',
  edit: 'Edit',
  validation: 'Validation',
  competitors: 'Competitors',
  research: 'Customer Research',
  planning: 'Planning',
  architecture: 'Architecture',
  roadmap: 'Roadmap',
  costs: 'Costs',
  predictions: 'Predictions',
  reports: 'Reports',
  workflow: 'AI Workflow',
  knowledge: 'Knowledge Base',
  organizations: 'Organizations',
  settings: 'Settings',
  members: 'Members',
  billing: 'Billing',
  'api-keys': 'API Keys',
  webhooks: 'Webhooks',
  'audit-logs': 'Audit Logs',
  profile: 'Profile',
  account: 'Account',
  security: 'Security',
  notifications: 'Notifications',
  admin: 'Admin',
  tenants: 'Tenants',
  usage: 'Usage',
  models: 'Models',
  jobs: 'Jobs',
};

export function Header({ onOpenMobileNav }: HeaderProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const setCommandMenuOpen = useUIStore((state) => state.setCommandMenuOpen);
  const logoutMutation = useLogout();
  const { activeWorkspace } = useWorkspace();

  const activeProjectId = extractProjectIdFromPath(pathname);
  const { data: activeProject } = useProject(activeProjectId || '');

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false);
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const breadcrumbs = useMemo(() => {
    if (!pathname) return [];
    const parts = pathname.split('/').filter(Boolean);
    const items: Array<{ label: string; href: string }> = [];
    let currentHref = '';
    parts.forEach((part, idx) => {
      currentHref += `/${part}`;
      let label = SEGMENT_LABELS[part];
      if (!label) {
        if (activeProjectId && part === activeProjectId) {
          label = activeProject?.name || 'Project';
        } else if (activeWorkspace && part === activeWorkspace.id) {
          label = activeWorkspace.name;
        } else if (idx > 0 && parts[idx - 1] === 'reports') {
          label = 'Report Detail';
        } else if (idx > 0 && parts[idx - 1] === 'architecture') {
          label = 'Blueprint';
        } else {
          label = part.length > 18 ? `${part.slice(0, 8)}...` : part;
        }
      }
      items.push({ label, href: currentHref });
    });
    return items;
  }, [pathname, activeProjectId, activeProject?.name, activeWorkspace]);

  const avatarSrc = resolveApiAssetUrl(user?.avatar_url);
  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-x-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileNav && (
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 lg:hidden hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open mobile navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.href}>
                {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 shrink-0" />}
                {isLast ? (
                  <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[180px]">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="hover:text-slate-900 dark:hover:text-white truncate max-w-[140px] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {(activeWorkspace || activeProject) && (
          <div className="hidden xl:flex items-center gap-2 pl-3 ml-2 border-l border-slate-200 dark:border-slate-800 text-xs">
            {activeWorkspace && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-slate-700 dark:text-slate-300 font-medium">
                <Building2 className="h-3 w-3 text-slate-400" />
                <span className="truncate max-w-[140px]">{activeWorkspace.name}</span>
              </span>
            )}
            {activeProject && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-1 text-blue-700 dark:text-blue-300 font-medium">
                <FolderKanban className="h-3 w-3" />
                <span className="truncate max-w-[140px]">{activeProject.name}</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setCommandMenuOpen(true)}
          aria-label="Open global search"
          className="inline-flex items-center gap-2 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 text-xs text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden sm:inline-block rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            ⌘K
          </kbd>
        </button>

        <ThemeSwitcher className="hidden sm:inline-flex" />

        <div className="relative" ref={notifMenuRef}>
          <button
            type="button"
            onClick={() => setIsNotificationsOpen((prev) => !prev)}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
            aria-expanded={isNotificationsOpen}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-lg z-50 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-slate-900 dark:text-white">Notifications</h2>
                <Link
                  href="/settings/notifications"
                  onClick={() => setIsNotificationsOpen(false)}
                  className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Preferences
                </Link>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No unread workspace notifications. In-app activity alerts are scheduled for a later phase.
              </p>
            </div>
          )}
        </div>

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            aria-expanded={isUserMenuOpen}
            aria-label="User profile menu"
            className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {avatarSrc ? (
              <img src={avatarSrc} alt="" className="h-6 w-6 rounded-full object-cover" />
            ) : (
              <span className="h-6 w-6 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center">
                {initials}
              </span>
            )}
            <span className="hidden sm:inline font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
              {user ? `${user.first_name} ${user.last_name}`.trim() : 'Account'}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-1.5 shadow-lg z-50">
              {user && (
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                </div>
              )}

              <Link
                href="/settings/profile"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <UserCircle className="h-4 w-4 text-slate-400" />
                <span>Profile Settings</span>
              </Link>
              <Link
                href="/settings/security"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Shield className="h-4 w-4 text-slate-400" />
                <span>Security &amp; Sessions</span>
              </Link>
              <Link
                href={activeWorkspace ? `/organizations/${activeWorkspace.id}/settings` : '/organizations'}
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                <span>Workspace Settings</span>
              </Link>

              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  logoutMutation.mutate();
                }}
                disabled={logoutMutation.isPending}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <LogOut className="h-4 w-4" />
                <span>{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
