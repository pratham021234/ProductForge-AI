'use client';

import React from 'react';
import Link from 'next/link';
import { RoadmapVersionHistory } from '@/features/roadmap/components/RoadmapVersionHistory';
import { ArrowLeft, History } from 'lucide-react';

export default function StandaloneVersionsPage() {
  const projectId = 'default-project-id';

  return (
    <div className="min-h-screen bg-slate-50/40 p-8 space-y-6 max-w-7xl mx-auto">
      <Link
        href="/roadmap"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmap Hub
      </Link>
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Roadmap Version History</h1>
        <p className="text-xs text-slate-500">Compare, restore, and clone roadmap snapshots across iterations.</p>
      </div>
      <RoadmapVersionHistory projectId={projectId} />
    </div>
  );
}
