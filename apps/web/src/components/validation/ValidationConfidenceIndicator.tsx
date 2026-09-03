'use client';

import React from 'react';
import { ShieldCheck, Info, Sparkles } from 'lucide-react';

interface ValidationConfidenceIndicatorProps {
  confidenceScore?: number; // 0.0 - 1.0
  mode?: string;
  className?: string;
}

export const ValidationConfidenceIndicator: React.FC<ValidationConfidenceIndicatorProps> = ({
  confidenceScore = 0.93,
  mode = 'standard',
  className = '',
}) => {
  const percentage = Math.round(confidenceScore * 100);

  const getConfidenceLevel = (score: number) => {
    if (score >= 95) return { label: 'Exceptional Confidence', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 90) return { label: 'High Confidence', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
    if (score >= 80) return { label: 'Moderate Confidence', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { label: 'Preliminary Estimation', color: 'text-slate-700 bg-slate-50 border-slate-200' };
  };

  const level = getConfidenceLevel(percentage);

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border text-xs font-medium shadow-xs transition-all hover:shadow-sm ${level.color} ${className}`}
      title={`AI scoring confidence derived from multi-agent validation heuristics in ${mode} mode.`}
    >
      <div className="flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-current animate-pulse" />
        <span className="font-semibold">{percentage}% Confidence</span>
      </div>
      <span className="w-1 h-1 rounded-full bg-current opacity-40"></span>
      <span className="opacity-90">{level.label}</span>
    </div>
  );
};
