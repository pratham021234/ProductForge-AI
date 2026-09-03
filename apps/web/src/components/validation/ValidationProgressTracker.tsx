'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCcw, CheckCircle2, Circle, AlertCircle, Sparkles, X, RotateCcw } from 'lucide-react';

interface ValidationProgressTrackerProps {
  isOpen: boolean;
  onClose?: () => void;
  onRetry?: () => void;
  isError?: boolean;
  errorMessage?: string;
  mode?: string;
}

interface StageItem {
  id: string;
  name: string;
  description: string;
  durationMs: number;
}

export const ValidationProgressTracker: React.FC<ValidationProgressTrackerProps> = ({
  isOpen,
  onClose,
  onRetry,
  isError = false,
  errorMessage,
  mode = 'standard',
}) => {
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [progressPercent, setProgressPercent] = useState(15);

  const stages: StageItem[] = [
    {
      id: 'validation_agent',
      name: 'Validation Agent',
      description: 'Evaluating problem severity, frequency, and audience friction',
      durationMs: mode === 'quick' ? 1500 : mode === 'deep' ? 4000 : 2500,
    },
    {
      id: 'research_agent',
      name: 'Research Agent',
      description: 'Scanning sector market opportunity, pricing parity, and signals',
      durationMs: mode === 'quick' ? 1500 : mode === 'deep' ? 4000 : 2500,
    },
    {
      id: 'scoring_engine',
      name: 'Scoring Engine',
      description: 'Calculating 6-score metric indices and confidence calibration',
      durationMs: mode === 'quick' ? 1200 : mode === 'deep' ? 3000 : 2000,
    },
    {
      id: 'report_builder',
      name: 'Report Builder',
      description: 'Assembling executive summary, risk mitigations, and version snapshot',
      durationMs: mode === 'quick' ? 1000 : mode === 'deep' ? 2500 : 1500,
    },
  ];

  useEffect(() => {
    if (!isOpen || isError) return;

    setCurrentStageIdx(0);
    setProgressPercent(15);

    let stage = 0;
    const interval = setInterval(() => {
      stage += 1;
      if (stage < stages.length) {
        setCurrentStageIdx(stage);
        setProgressPercent(Math.round(((stage + 1) / stages.length) * 90));
      } else {
        setProgressPercent(98);
        clearInterval(interval);
      }
    }, stages[stage]?.durationMs || 2500);

    return () => clearInterval(interval);
  }, [isOpen, isError, mode]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isError ? 'Validation Failed' : 'Autonomous AI Evaluation'}
              </h3>
              <p className="text-xs text-slate-500">
                {isError ? 'Encountered an issue during execution' : `Executing in ${mode.toUpperCase()} mode`}
              </p>
            </div>
          </div>
          {onClose && !isError && (
            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Progress Bar */}
        {!isError && (
          <div className="my-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span>Execution Pipeline</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="my-5 rounded-xl bg-rose-50 p-4 border border-rose-200 text-xs text-rose-800 space-y-2">
            <div className="flex items-center gap-2 font-bold text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>Execution Error</span>
            </div>
            <p>{errorMessage || 'Failed to complete validation analysis. Please check network and retry.'}</p>
          </div>
        )}

        {/* Stage Stepper */}
        {!isError && (
          <div className="space-y-4 my-4">
            {stages.map((stg, idx) => {
              const isDone = idx < currentStageIdx;
              const isCurrent = idx === currentStageIdx;

              return (
                <div key={stg.id} className="flex items-start gap-3 text-xs">
                  <div className="mt-0.5">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : isCurrent ? (
                      <RefreshCcw className="w-4 h-4 text-indigo-600 animate-spin" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300" />
                    )}
                  </div>
                  <div>
                    <h4
                      className={`font-semibold ${
                        isDone ? 'text-slate-900' : isCurrent ? 'text-indigo-600 font-bold' : 'text-slate-400'
                      }`}
                    >
                      {stg.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-tight">{stg.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          {isError && onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry Validation
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors"
            >
              {isError ? 'Close' : 'Minimize Progress'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
