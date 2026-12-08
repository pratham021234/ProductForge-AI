"use client";

import React from 'react';
import Link from 'next/link';
import { useProjects } from '@/hooks/useProjects';
import { Loader2, ArrowRight, Activity, Users, FileText } from 'lucide-react';

export default function GlobalCompetitorsDashboard() {
  const { data: projects, isLoading } = useProjects();

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const items = projects?.items ?? [];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Competitor Intelligence</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-base">
          Select a project to view its competitive landscape, feature matrix, pricing intelligence, and market positioning.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((project: any) => (
          <Link 
            key={project.id} 
            href={`/dashboard/projects/${project.id}/competitors`}
            className="group block"
          >
            <div className="bg-card border rounded-xl p-6 shadow-sm hover:shadow-md hover:border-primary/50 transition-all h-full flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-primary/10 text-primary rounded-lg group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6" />
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <h2 className="text-xl font-semibold mb-2">{project.name}</h2>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-grow">{project.description}</p>
              
              <div className="flex gap-4 text-xs font-medium text-muted-foreground mt-4 pt-4 border-t">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" /> Competitor Tracking
                </div>
                <div className="flex items-center gap-1">
                  <FileText className="w-4 h-4" /> Market Reports
                </div>
              </div>
            </div>
          </Link>
        ))}

        {items.length === 0 && (
          <div className="col-span-full bg-card border border-dashed rounded-xl p-10 text-center">
            <p className="text-muted-foreground mb-4">You don't have any active projects yet.</p>
            <Link 
              href="/dashboard/projects/new"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4"
            >
              Create New Project
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
