'use client';

import React, { useState } from 'react';
import { ScoreMetricItem } from '@/hooks/useIdeaValidation';
import { ValidationScoreCard } from './ValidationScoreCard';
import { X, Sparkles, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ValidationScoreGridProps {
  metrics: ScoreMetricItem[];
  isLoading?: boolean;
}

export const ValidationScoreGrid: React.FC<ValidationScoreGridProps> = ({
  metrics,
  isLoading = false,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<ScoreMetricItem | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="h-56 rounded-2xl border border-slate-200/80 bg-white/50 p-5 animate-pulse flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="h-4 w-20 bg-slate-200 rounded-full" />
              <div className="h-6 w-48 bg-slate-200 rounded-md" />
            </div>
            <div className="flex justify-between items-center">
              <div className="h-10 w-24 bg-slate-200 rounded-lg" />
              <div className="h-16 w-16 bg-slate-200 rounded-full" />
            </div>
            <div className="h-4 w-full bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {metrics.map((metric) => (
          <ValidationScoreCard
            key={metric.key}
            metric={metric}
            onViewDetails={(m) => setSelectedMetric(m)}
          />
        ))}
      </div>

      {/* Detailed Modal Dialog */}
      {selectedMetric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedMetric.name}</h3>
                  <span className="text-xs text-slate-500 font-medium">{selectedMetric.benchmark_comparison}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedMetric(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Score</span>
                  <div className="text-3xl font-black text-slate-900">
                    {selectedMetric.score}
                    <span className="text-base text-slate-400 font-normal"> / {selectedMetric.max_score}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Confidence</span>
                  <div className="text-base font-bold text-indigo-600">
                    {Math.round(selectedMetric.confidence * 100)}%
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">Executive Summary</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedMetric.description}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5">In-depth AI Reasoning</h4>
                <div className="rounded-xl bg-indigo-50/50 p-3.5 border border-indigo-100 text-sm text-indigo-950 leading-relaxed font-normal">
                  {selectedMetric.reasoning}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedMetric(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
