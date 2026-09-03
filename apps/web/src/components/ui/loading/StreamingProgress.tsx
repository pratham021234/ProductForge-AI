'use client';

import React from 'react';
import { Sparkles, CheckCircle2, Loader2, Zap } from 'lucide-react';

export interface StepItem {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

interface StreamingProgressProps {
  title?: string;
  subtitle?: string;
  steps: StepItem[];
  progressPercent: number;
}

export const StreamingProgress: React.FC<StreamingProgressProps> = ({
  title = 'AI Generation in Progress',
  subtitle = 'Synthesizing multi-agent intelligence in real-time...',
  steps,
  progressPercent,
}) => {
  return (
    <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md space-y-5 max-w-xl mx-auto animate-in zoom-in-95 duration-200">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 shrink-0">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
          <span>Pipeline Progress</span>
          <span className="font-mono text-indigo-600 dark:text-indigo-400">{progressPercent}%</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-200 dark:border-slate-700">
          <div
            className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Step Sequence */}
      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        {steps.map((step, idx) => {
          const isCompleted = step.status === 'completed';
          const isRunning = step.status === 'running';

          return (
            <div
              key={step.id || idx}
              className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                isRunning
                  ? 'bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 font-bold text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-500/20'
                  : isCompleted
                  ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  : 'bg-transparent border-transparent text-slate-400 dark:text-slate-600'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : isRunning ? (
                  <Loader2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 shrink-0" />
                )}
                <span>{step.label}</span>
              </div>

              <span className="text-[10px] uppercase tracking-wider font-mono font-semibold">
                {step.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
