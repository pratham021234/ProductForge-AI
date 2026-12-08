'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FolderKanban, Settings, Building2, Plus } from 'lucide-react';
import { useUIStore } from '@/stores/ui';
import { useProjects } from '@/hooks/useProjects';
import { useWorkspace } from '@/hooks/useWorkspace';

export function CommandMenu() {
  const router = useRouter();
  const { isCommandMenuOpen, setCommandMenuOpen, toggleCommandMenu } = useUIStore();
  const [query, setQuery] = useState('');
  const { activeWorkspaceId } = useWorkspace();

  const { data: projects } = useProjects(query ? { search: query } : {});

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleCommandMenu();
      } else if (e.key === 'Escape' && isCommandMenuOpen) {
        e.preventDefault();
        setCommandMenuOpen(false);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [toggleCommandMenu, isCommandMenuOpen, setCommandMenuOpen]);

  if (!isCommandMenuOpen) return null;

  const navigate = (href: string) => {
    setCommandMenuOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <div className="relative z-50" role="dialog" aria-modal="true" aria-label="Command palette">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={() => setCommandMenuOpen(false)}
      />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-20">
        <div className="mx-auto max-w-xl transform divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden rounded-xl bg-white dark:bg-slate-900 shadow-2xl ring-1 ring-slate-200 dark:ring-slate-800 transition-all">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              className="h-12 w-full border-0 bg-transparent pl-11 pr-4 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-0 sm:text-sm"
              placeholder="Search projects or jump to workspace settings..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>

          <ul className="max-h-96 overflow-y-auto p-2 text-sm text-slate-700 dark:text-slate-200" role="listbox">
            {query && projects?.items?.length === 0 && (
              <li className="p-4 text-center text-xs text-slate-500">No matching projects found.</li>
            )}

            {projects?.items?.length > 0 && (
              <li className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Projects
              </li>
            )}
            {projects?.items?.map((p: any) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => navigate(`/dashboard/projects/${p.id}`)}
                  className="group flex w-full items-center rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-600 hover:text-white transition-colors"
                >
                  <FolderKanban className="h-4 w-4 flex-none text-slate-400 group-hover:text-white mr-3" />
                  <span className="flex-auto truncate font-medium">{p.name}</span>
                  <span className="ml-3 flex-none text-[11px] text-slate-400 group-hover:text-blue-100">
                    {p.status}
                  </span>
                </button>
              </li>
            ))}

            {!query && (
              <>
                <li className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Quick Navigation
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/projects/new')}
                    className="group flex w-full items-center rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    <Plus className="h-4 w-4 flex-none text-slate-400 group-hover:text-white mr-3" />
                    <span>New Project</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        activeWorkspaceId
                          ? `/organizations/${activeWorkspaceId}/settings`
                          : '/organizations'
                      )
                    }
                    className="group flex w-full items-center rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    <Building2 className="h-4 w-4 flex-none text-slate-400 group-hover:text-white mr-3" />
                    <span>Organization Settings</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/settings/profile')}
                    className="group flex w-full items-center rounded-lg px-3 py-2 text-left text-xs hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    <Settings className="h-4 w-4 flex-none text-slate-400 group-hover:text-white mr-3" />
                    <span>Account &amp; Profile Settings</span>
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
