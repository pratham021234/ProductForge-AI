'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { restoreSession } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useProjects } from '@/hooks/useProjects';

interface LegacyRedirectProps {
  /** Direct canonical destination path (e.g. '/dashboard/projects/123/architecture') */
  targetPath?: string;
  /** Resolve active project subpath (e.g. '/architecture', '/costs', '/roadmap', '/workflow') */
  projectSubpath?: string;
  /** Default query params to merge (without overwriting explicit incoming query params) */
  defaultQuery?: Record<string, string>;
  /** Resolve active organization subpath (e.g. '/settings') */
  organizationSubpath?: string;
}

export function LegacyRedirect({
  targetPath,
  projectSubpath,
  defaultQuery,
  organizationSubpath,
}: LegacyRedirectProps) {
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const { activeWorkspaceId, isLoading: orgLoading, hasLoadedOrganizations } = useWorkspace();
  const { data: projectsData, isLoading: projectsLoading } = useProjects({ size: 5 });

  useEffect(() => {
    let active = true;

    const buildUrl = (basePath: string) => {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const params = new URLSearchParams(search);
      if (defaultQuery) {
        for (const [k, v] of Object.entries(defaultQuery)) {
          if (!params.has(k)) {
            params.set(k, v);
          }
        }
      }
      const qs = params.toString();
      return qs ? `${basePath}?${qs}` : basePath;
    };

    async function resolveAndRedirect() {
      if (targetPath) {
        router.replace(buildUrl(targetPath));
        return;
      }

      if (!accessToken || !user) {
        const ok = await restoreSession();
        if (!active) return;
        if (!ok) {
          const current =
            typeof window !== 'undefined'
              ? `${window.location.pathname}${window.location.search}`
              : '/dashboard';
          router.replace(`/auth/login?next=${encodeURIComponent(current)}`);
          return;
        }
      }

      if (organizationSubpath) {
        if (orgLoading && !hasLoadedOrganizations) return;
        const dest = activeWorkspaceId
          ? `/organizations/${activeWorkspaceId}${organizationSubpath}`
          : '/organizations';
        router.replace(buildUrl(dest));
        return;
      }

      if (projectSubpath) {
        if ((orgLoading && !hasLoadedOrganizations) || (activeWorkspaceId && projectsLoading)) {
          return;
        }
        const firstProjectId = projectsData?.items?.[0]?.id;
        const dest = firstProjectId
          ? `/dashboard/projects/${firstProjectId}${projectSubpath}`
          : '/dashboard/projects';
        router.replace(buildUrl(dest));
      }
    }

    resolveAndRedirect();
    return () => {
      active = false;
    };
  }, [
    targetPath,
    projectSubpath,
    defaultQuery,
    organizationSubpath,
    accessToken,
    user,
    activeWorkspaceId,
    orgLoading,
    hasLoadedOrganizations,
    projectsLoading,
    projectsData,
    router,
  ]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center p-8 text-sm text-slate-500 gap-2">
      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
      <span>Redirecting to canonical workspace...</span>
    </div>
  );
}
