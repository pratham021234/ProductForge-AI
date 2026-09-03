'use client';

import React from 'react';

export function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse pb-16">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-4 w-96 bg-slate-100 dark:bg-slate-800/60 rounded" />
        </div>
        <div className="h-10 w-56 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>

      {/* 6 Executive Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <div className="flex justify-between items-center">
              <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="h-5 w-16 rounded-full bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="h-3 w-20 bg-slate-100 dark:bg-slate-800 rounded" />
            <div className="h-6 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        ))}
      </div>

      {/* Health Score & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 h-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <div className="h-5 w-44 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-6 w-20 bg-slate-100 dark:bg-slate-800 rounded-full" />
          </div>
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0" />
            <div className="space-y-3 flex-1">
              <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800 rounded" />
            </div>
          </div>
          <div className="h-4 w-40 bg-slate-100 dark:bg-slate-800 rounded" />
        </div>

        <div className="lg:col-span-5 h-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-xl bg-slate-100 dark:bg-slate-800 p-3 space-y-2">
                <div className="h-6 w-6 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 9 Modules Progress Banner & Grid */}
      <div className="space-y-4">
        <div className="h-36 rounded-2xl bg-slate-900 border border-slate-800 p-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
            <div key={m} className="h-40 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex justify-between">
                <div className="h-7 w-7 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-5 w-16 rounded bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex justify-between">
            <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-6 w-20 bg-slate-100 dark:bg-slate-800 rounded" />
          </div>
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl bg-slate-50 dark:bg-slate-800/40 p-4 space-y-3">
              <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
              <div className="h-3 w-full bg-slate-200 dark:bg-slate-700 rounded" />
              <div className="h-10 w-full bg-white dark:bg-slate-900 rounded" />
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded" />
          {[1, 2, 3, 4].map((a) => (
            <div key={a} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3.5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-2.5 w-1/3 bg-slate-100 dark:bg-slate-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
