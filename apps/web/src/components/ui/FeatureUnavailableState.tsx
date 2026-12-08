import React from 'react';
import Link from 'next/link';
import { Clock } from 'lucide-react';

interface FeatureUnavailableStateProps {
  title: string;
  description: string;
  phaseLabel?: string;
  backHref?: string;
  backLabel?: string;
}

export function FeatureUnavailableState({
  title,
  description,
  phaseLabel = 'Scheduled for Phase 5',
  backHref = '/dashboard',
  backLabel = 'Return to Dashboard',
}: FeatureUnavailableStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 sm:p-10 text-center space-y-4 shadow-sm">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
        <Clock className="h-5 w-5" />
      </div>
      <div className="space-y-1.5 max-w-lg mx-auto">
        <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          {phaseLabel} · Not Yet Enabled
        </span>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white pt-1">{title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{description}</p>
      </div>
      <div className="pt-2">
        <Link
          href={backHref}
          className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
