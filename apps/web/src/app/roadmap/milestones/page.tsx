'use client';

import React from 'react';
import Link from 'next/link';
import { MilestoneTrackingSystem } from '@/features/roadmap/components/MilestoneTrackingSystem';
import { useRoadmapData, useUpdateRoadmap } from '@/features/roadmap/api';
import { ArrowLeft, Loader2, Flag } from 'lucide-react';

export default function StandaloneMilestonesPage() {
  const projectId = 'default-project-id';
  const { data: roadmap, isLoading } = useRoadmapData(projectId);
  const updateRoadmap = useUpdateRoadmap(projectId);

  if (isLoading || !roadmap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 p-8 space-y-6 max-w-7xl mx-auto">
      <Link
        href="/roadmap"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmap Hub
      </Link>
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Milestone Tracking System</h1>
        <p className="text-xs text-slate-500">Key strategic delivery milestones and progress completion tracking.</p>
      </div>
      <MilestoneTrackingSystem
        roadmap={roadmap}
        onUpdateRoadmap={async (updated) => { await updateRoadmap.mutateAsync(updated); }}
      />
    </div>
  );
}
