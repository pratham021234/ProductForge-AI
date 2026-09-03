'use client';

import React from 'react';

export const CompetitorSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Banner Skeleton */}
      <div className="h-44 rounded-2xl bg-slate-200" />

      {/* Grid Skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-64 rounded-2xl bg-slate-200/80 p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-300 rounded-xl" />
              <div className="space-y-1 flex-1">
                <div className="h-4 w-28 bg-slate-300 rounded" />
                <div className="h-3 w-16 bg-slate-300 rounded" />
              </div>
            </div>
            <div className="h-12 bg-slate-100 rounded-xl" />
            <div className="h-16 bg-slate-100 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
};
