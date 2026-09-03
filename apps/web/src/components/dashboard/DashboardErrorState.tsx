'use client';

import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

interface DashboardErrorStateProps {
  error?: any;
  onRetry?: () => void;
}

export function DashboardErrorState({ error, onRetry }: DashboardErrorStateProps) {
  const errorMessage =
    error?.response?.data?.detail ||
    error?.message ||
    'Unable to load dashboard intelligence data. Please check your network connection and try again.';

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center justify-center mb-4 shadow-sm">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
        Dashboard Synchronization Error
      </h3>

      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
        {errorMessage}
      </p>

      <div className="mt-6 flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Connection</span>
          </button>
        )}

        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>View Projects</span>
        </Link>
      </div>
    </div>
  );
}
