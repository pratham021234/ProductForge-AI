'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to home</span>
        </Link>
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center tracking-tight">
            PF
          </span>
          <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            ProductForge AI
          </span>
        </Link>
      </div>

      <main id="main-content" className="my-auto py-8 w-full max-w-md mx-auto">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
        {footer && <div className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</div>}
      </main>

      <div className="text-center text-xs text-slate-500 dark:text-slate-500">
        Your AI Product Team. From Idea to Launch.
      </div>
    </div>
  );
}
