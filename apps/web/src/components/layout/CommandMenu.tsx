'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FolderKanban, Users, Settings } from 'lucide-react';
import { useUIStore } from '@/stores/ui';
import { useProjects } from '@/hooks/useProjects';

export function CommandMenu() {
  const router = useRouter();
  const { isCommandMenuOpen, setCommandMenuOpen, toggleCommandMenu } = useUIStore();
  const [query, setQuery] = useState('');
  
  // Realistically we'd use a global search API, but we'll use projects for now
  const { data: projects } = useProjects({ search: query });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleCommandMenu();
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [toggleCommandMenu]);

  if (!isCommandMenuOpen) return null;

  return (
    <div className="relative z-50" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-gray-500 bg-opacity-25 transition-opacity" onClick={() => setCommandMenuOpen(false)}></div>
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 md:p-20">
        <div className="mx-auto max-w-xl transform divide-y divide-gray-100 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 transition-all">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-gray-400" aria-hidden="true" />
            <input
              type="text"
              className="h-12 w-full border-0 bg-transparent pl-11 pr-4 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm"
              placeholder="Search projects, members, settings..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>

          <ul className="max-h-96 overflow-y-auto p-2 text-sm text-gray-700" role="listbox">
            {query && projects?.items?.length === 0 && (
              <li className="p-4 text-center text-sm text-gray-500">No results found.</li>
            )}
            
            {projects?.items?.length > 0 && (
              <li className="px-3 py-2 text-xs font-semibold text-gray-500">Projects</li>
            )}
            {projects?.items?.map((p: any) => (
              <li 
                key={p.id} 
                className="group flex cursor-pointer select-none items-center rounded-md px-3 py-2 hover:bg-indigo-600 hover:text-white"
                onClick={() => {
                  router.push(`/dashboard/projects/${p.id}`);
                  setCommandMenuOpen(false);
                }}
              >
                <FolderKanban className="h-5 w-5 flex-none text-gray-400 group-hover:text-white mr-3" />
                <span className="flex-auto truncate">{p.name}</span>
                <span className="ml-3 flex-none text-xs text-gray-400 group-hover:text-indigo-200">{p.status}</span>
              </li>
            ))}

            {!query && (
              <>
                <li className="px-3 py-2 text-xs font-semibold text-gray-500">Quick Links</li>
                <li className="group flex cursor-pointer select-none items-center rounded-md px-3 py-2 hover:bg-indigo-600 hover:text-white" onClick={() => { router.push('/settings/organization'); setCommandMenuOpen(false); }}>
                  <Settings className="h-5 w-5 flex-none text-gray-400 group-hover:text-white mr-3" /> Organization Settings
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
