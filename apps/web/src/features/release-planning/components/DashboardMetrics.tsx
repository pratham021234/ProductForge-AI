import React from 'react';
import { ReleasePlan } from '../types';
import { Flag, Boxes, Milestone, Rocket } from 'lucide-react';

export function DashboardMetrics({ plan }: { plan: ReleasePlan }) {
  const totalReleases = plan.releases.length;
  const totalFeatures = plan.releases.reduce((acc, r) => acc + r.features.length, 0);
  const totalSprints = plan.releases.reduce((acc, r) => acc + r.sprints.length, 0);
  
  // Calculate total duration across all sprints
  const totalDurationWeeks = plan.releases.reduce((acc, r) => {
    return acc + r.sprints.reduce((sum, s) => sum + s.duration_weeks, 0);
  }, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
        <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
          <Rocket className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Target Releases</p>
          <p className="text-2xl font-black text-gray-900">{totalReleases}</p>
        </div>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
          <Boxes className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Features</p>
          <p className="text-2xl font-black text-gray-900">{totalFeatures}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
        <div className="bg-emerald-50 p-3 rounded-lg text-emerald-600">
          <Flag className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Planned Sprints</p>
          <p className="text-2xl font-black text-gray-900">{totalSprints}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
        <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
          <Milestone className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Timeline</p>
          <p className="text-2xl font-black text-gray-900">~{totalDurationWeeks} wks</p>
        </div>
      </div>
    </div>
  );
}
