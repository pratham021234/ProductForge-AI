import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  FolderKanban,
  Search,
  Layers,
  Cpu,
  Map,
  FileBarChart,
  GitBranch,
  Settings,
  Building2,
  LifeBuoy,
  ShieldAlert,
} from 'lucide-react';

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  matchPrefixes?: string[];
  requiresProject?: boolean;
  disabledHint?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export function extractProjectIdFromPath(pathname: string | null): string | null {
  if (!pathname) return null;
  const match = pathname.match(/^\/dashboard\/projects\/([^/]+)/);
  if (!match) return null;
  const candidate = match[1];
  if (!candidate || candidate === 'new') return null;
  return candidate;
}

export function getNavigationSections(params: {
  activeProjectId?: string | null;
  activeWorkspaceId?: string | null;
  isPlatformAdmin?: boolean;
}): NavSection[] {
  const { activeProjectId, activeWorkspaceId, isPlatformAdmin } = params;
  const projectHref = (subpath: string) =>
    activeProjectId ? `/dashboard/projects/${activeProjectId}${subpath}` : '/dashboard/projects';

  const coreItems: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, matchPrefixes: ['/dashboard'] },
    {
      name: 'Projects',
      href: '/dashboard/projects',
      icon: FolderKanban,
      matchPrefixes: ['/dashboard/projects'],
    },
  ];

  const lifecycleItems: NavItem[] = [
    {
      name: 'Research',
      href: projectHref('/research'),
      icon: Search,
      requiresProject: true,
      matchPrefixes: ['/research', '/competitors', '/validation'],
    },
    {
      name: 'Product planning',
      href: projectHref('/planning'),
      icon: Layers,
      requiresProject: true,
      matchPrefixes: ['/planning', '/mvp', '/prd', '/releases', '/module5-'],
    },
    {
      name: 'Architecture',
      href: projectHref('/architecture'),
      icon: Cpu,
      requiresProject: true,
      matchPrefixes: ['/architecture'],
    },
    {
      name: 'Roadmaps',
      href: projectHref('/roadmap'),
      icon: Map,
      requiresProject: true,
      matchPrefixes: ['/roadmap'],
    },
    {
      name: 'Reports',
      href: projectHref('/reports'),
      icon: FileBarChart,
      requiresProject: true,
      matchPrefixes: ['/reports'],
    },
    {
      name: 'AI workflows',
      href: projectHref('/workflow'),
      icon: GitBranch,
      requiresProject: true,
      matchPrefixes: ['/workflow'],
    },
  ];

  const workspaceItems: NavItem[] = [
    {
      name: 'Organizations',
      href: activeWorkspaceId ? `/organizations/${activeWorkspaceId}/settings` : '/organizations',
      icon: Building2,
      matchPrefixes: ['/organizations'],
    },
    {
      name: 'Settings',
      href: '/settings/profile',
      icon: Settings,
      matchPrefixes: ['/settings'],
    },
    {
      name: 'Help and support',
      href: '/contact',
      icon: LifeBuoy,
      matchPrefixes: ['/contact'],
    },
  ];

  if (isPlatformAdmin) {
    workspaceItems.push({
      name: 'Platform Admin',
      href: '/admin/tenants',
      icon: ShieldAlert,
      matchPrefixes: ['/admin'],
    });
  }

  return [
    { title: 'Workspace', items: coreItems },
    { title: 'Product Lifecycle', items: lifecycleItems },
    { title: 'Account & Support', items: workspaceItems },
  ];
}

export function isNavItemActive(pathname: string | null, item: NavItem): boolean {
  if (!pathname) return false;
  if (item.href === '/dashboard') {
    return pathname === '/dashboard';
  }
  if (item.href === '/dashboard/projects') {
    return (
      pathname === '/dashboard/projects' ||
      pathname === '/dashboard/projects/new' ||
      /^\/dashboard\/projects\/[^/]+(\/edit)?$/.test(pathname)
    );
  }
  if (pathname === item.href) return true;
  if (item.requiresProject && item.matchPrefixes) {
    return item.matchPrefixes.some((prefix) => pathname.includes(prefix));
  }
  return Boolean(item.matchPrefixes?.some((prefix) => pathname.startsWith(prefix)));
}
