'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useProjects } from '@/hooks/useProjects';
import Link from 'next/link';
import { FolderKanban, ChevronDown, Check, Plus, Layers, Search } from 'lucide-react';

interface DashboardProjectSelectorProps {
  selectedProjectId?: string;
  onSelectProject: (projectId: string | undefined) => void;
}

export function DashboardProjectSelector({
  selectedProjectId,
  onSelectProject,
}: DashboardProjectSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: projectsData, isLoading } = useProjects({ size: 50 });
  const projects = projectsData?.items || [];

  const selectedProject = projects.find((p: any) => p.id === selectedProjectId);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredProjects = projects.filter((p: any) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
          {selectedProject ? <FolderKanban className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
        </div>
        <div className="text-left">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block leading-none">
            Intelligence Scope
          </span>
          <span className="font-bold text-xs truncate max-w-[180px] block mt-0.5">
            {selectedProject ? selectedProject.name : 'Workspace Rollup (All Projects)'}
          </span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 sm:left-0 z-50 mt-2 w-72 origin-top-left rounded-2xl bg-white dark:bg-slate-900 shadow-xl ring-1 ring-black/5 dark:ring-white/10 border border-slate-200 dark:border-slate-800 p-2 focus:outline-none animate-fadeIn">
          {/* Search Input */}
          <div className="relative p-1 mb-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1 py-1">
            {/* Option: All Projects */}
            <button
              onClick={() => {
                onSelectProject(undefined);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                !selectedProjectId
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-indigo-500" />
                <span>Workspace Rollup (All Projects)</span>
              </div>
              {!selectedProjectId && <Check className="w-3.5 h-3.5 text-indigo-600" />}
            </button>

            {/* Project List */}
            {filteredProjects.map((p: any) => {
              const isSelected = p.id === selectedProjectId;

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectProject(p.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FolderKanban className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{p.name}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                </button>
              );
            })}

            {filteredProjects.length === 0 && (
              <div className="p-3 text-center text-xs text-slate-400">
                No matching projects
              </div>
            )}
          </div>

          {/* Footer: Create Project */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 mt-1">
            <Link
              href="/dashboard/projects/new"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Project</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
