'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, TrendingUp, TrendingDown, Minus, Info, HelpCircle, Activity } from 'lucide-react';
import { ScoreMetricItem } from '@/hooks/useIdeaValidation';

interface ValidationScoreCardProps {
  metric: ScoreMetricItem;
  onViewDetails?: (metric: ScoreMetricItem) => void;
  className?: string;
}

export const ValidationScoreCard: React.FC<ValidationScoreCardProps> = ({
  metric,
  onViewDetails,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // SVG Progress Ring calculations
  const radius = 34;
  const strokeWidth = 5;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (metric.percentage / 100) * circumference;

  // Theme palettes
  const colorMap = {
    emerald: {
      ring: 'text-emerald-500',
      bgGlow: 'from-emerald-500/10 to-transparent',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      text: 'text-emerald-600',
      borderHover: 'hover:border-emerald-300',
      bar: 'bg-emerald-500',
    },
    indigo: {
      ring: 'text-indigo-600',
      bgGlow: 'from-indigo-500/10 to-transparent',
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      text: 'text-indigo-600',
      borderHover: 'hover:border-indigo-300',
      bar: 'bg-indigo-600',
    },
    amber: {
      ring: 'text-amber-500',
      bgGlow: 'from-amber-500/10 to-transparent',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      text: 'text-amber-600',
      borderHover: 'hover:border-amber-300',
      bar: 'bg-amber-500',
    },
    rose: {
      ring: 'text-rose-500',
      bgGlow: 'from-rose-500/10 to-transparent',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      text: 'text-rose-600',
      borderHover: 'hover:border-rose-300',
      bar: 'bg-rose-500',
    },
  };

  const currentTheme = colorMap[metric.color] || colorMap.indigo;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-md ${currentTheme.borderHover} ${className}`}
    >
      {/* Background Subtle Gradient Glow */}
      <div className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${currentTheme.bgGlow} opacity-40 transition-opacity group-hover:opacity-70`} />

      <div>
        {/* Header: Metric Name & Trend Badge */}
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/80">
              {metric.key}
            </span>
            <h3 className="mt-1.5 text-base font-bold text-slate-900 group-hover:text-indigo-950 transition-colors">
              {metric.name}
            </h3>
          </div>

          {/* Delta Trend */}
          {metric.delta && (
            <div
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${
                metric.trend === 'up'
                  ? 'bg-emerald-50 text-emerald-700'
                  : metric.trend === 'down'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
              title="Historical delta compared to prior iteration"
            >
              {metric.trend === 'up' && <TrendingUp className="w-3 h-3 text-emerald-600" />}
              {metric.trend === 'down' && <TrendingDown className="w-3 h-3 text-rose-600" />}
              {metric.trend === 'stable' && <Minus className="w-3 h-3 text-slate-500" />}
              <span>{metric.delta}</span>
            </div>
          )}
        </div>

        {/* Center: Circular Progress Ring & Score */}
        <div className="relative my-4 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className={`text-4xl font-black tracking-tight ${currentTheme.text}`}>
                {metric.score}
              </span>
              <span className="text-sm font-medium text-slate-400">/{metric.max_score}</span>
            </div>
            <span className="mt-1 text-xs font-medium text-slate-500 flex items-center gap-1">
              <Activity className="w-3 h-3 text-slate-400" />
              {metric.benchmark_comparison}
            </span>
          </div>

          {/* Animated SVG Ring */}
          <div className="relative flex items-center justify-center">
            <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
              {/* Track */}
              <circle
                stroke="currentColor"
                className="text-slate-100"
                fill="transparent"
                strokeWidth={strokeWidth}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              {/* Filled Ring */}
              <circle
                stroke="currentColor"
                className={`${currentTheme.ring} transition-all duration-1000 ease-out`}
                fill="transparent"
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
            </svg>
            <div className="absolute text-[11px] font-bold text-slate-700">
              {metric.percentage}%
            </div>
          </div>
        </div>

        {/* Short Description */}
        <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
          {metric.description}
        </p>
      </div>

      {/* Footer Drawer: Reasoning & Expand / Collapse */}
      <div className="relative mt-4 pt-3 border-t border-slate-100">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex w-full items-center justify-between text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            AI Reasoning Analysis
          </span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {isExpanded && (
          <div className="mt-2.5 rounded-xl bg-slate-50/90 p-3 text-xs text-slate-700 border border-slate-200/60 animate-in fade-in slide-in-from-top-1 duration-200">
            <p className="leading-relaxed font-normal">{metric.reasoning}</p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-medium pt-2 border-t border-slate-200/50">
              <span>Confidence: {Math.round(metric.confidence * 100)}%</span>
              {onViewDetails && (
                <button
                  onClick={() => onViewDetails(metric)}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold underline underline-offset-2"
                >
                  View Details &rarr;
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
