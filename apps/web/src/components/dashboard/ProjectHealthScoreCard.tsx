'use client';

import React, { useState } from 'react';
import { ProjectHealthScore, HealthScoreComponent } from '@/hooks/useDashboard';
import { ShieldCheck, AlertTriangle, AlertOctagon, HelpCircle, ChevronDown, ChevronUp, Sparkles, Clock } from 'lucide-react';

interface ProjectHealthScoreCardProps {
  healthScore?: ProjectHealthScore;
  projectName?: string;
}

export function ProjectHealthScoreCard({ healthScore, projectName }: ProjectHealthScoreCardProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  if (!healthScore) return null;

  const score = healthScore.overall_score;
  const status = healthScore.status;

  // SVG Circular Gauge Calculations
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Color Mapping
  const getColorStyles = (status: string) => {
    switch (status) {
      case 'Excellent':
        return {
          stroke: '#10b981', // emerald-500
          text: 'text-emerald-600 dark:text-emerald-400',
          bg: 'bg-emerald-50 dark:bg-emerald-950/40',
          border: 'border-emerald-200 dark:border-emerald-800',
          badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300',
          icon: ShieldCheck
        };
      case 'Healthy':
        return {
          stroke: '#6366f1', // indigo-500
          text: 'text-indigo-600 dark:text-indigo-400',
          bg: 'bg-indigo-50 dark:bg-indigo-950/40',
          border: 'border-indigo-200 dark:border-indigo-800',
          badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300',
          icon: ShieldCheck
        };
      case 'At Risk':
        return {
          stroke: '#f59e0b', // amber-500
          text: 'text-amber-600 dark:text-amber-400',
          bg: 'bg-amber-50 dark:bg-amber-950/40',
          border: 'border-amber-200 dark:border-amber-800',
          badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
          icon: AlertTriangle
        };
      default:
        return {
          stroke: '#f43f5e', // rose-500
          text: 'text-rose-600 dark:text-rose-400',
          bg: 'bg-rose-50 dark:bg-rose-950/40',
          border: 'border-rose-200 dark:border-rose-800',
          badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300',
          icon: AlertOctagon
        };
    }
  };

  const style = getColorStyles(status);
  const StatusIcon = style.icon;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Just now';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded-xl ${style.bg} ${style.border} border`}>
            <Sparkles className={`w-5 h-5 ${style.text}`} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              Project Health Score
              {projectName && (
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                  {projectName}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3.5 h-3.5" />
              Updated {formatDate(healthScore.last_updated)}
            </p>
          </div>
        </div>

        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${style.badge}`}>
          <StatusIcon className="w-3.5 h-3.5" />
          {status}
        </span>
      </div>

      {/* Main Meter & Summary */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Circular Gauge */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 128 128">
              {/* Background Circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-100 dark:stroke-slate-800"
                strokeWidth="10"
                fill="none"
              />
              {/* Progress Stroke */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke={style.stroke}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
              />
            </svg>

            {/* Centered Score */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {score}
              </span>
              <span className="text-xs font-medium text-slate-400">/ 100</span>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2 text-center">
            Composite Product Readiness
          </p>
        </div>

        {/* Health Description & High-Level Progress */}
        <div className="md:col-span-7 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {status === 'Excellent' && 'Ready for Full-Scale Acceleration'}
              {status === 'Healthy' && 'Strong Validation & High Market Viability'}
              {status === 'At Risk' && 'Critical Gaps Detected in Core Modules'}
              {status === 'Incomplete' && 'Initial Intelligence Synthesis Pending'}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              {healthScore.summary || 'Derived from idea validation, competitor research, customer personas, MVP scoping, delivery roadmap, and architecture readiness.'}
            </p>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Completed Stages</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {healthScore.components.filter(c => c.status === 'Completed').length} of {healthScore.components.length}
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">Confidence Level</span>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {score >= 75 ? 'High (88%)' : (score >= 50 ? 'Moderate (64%)' : 'Preliminary')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Component Breakdown */}
      <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors py-1"
        >
          <span>{showBreakdown ? 'Hide' : 'View'} Intelligence Score Breakdown ({healthScore.components.length} Components)</span>
          {showBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showBreakdown && (
          <div className="mt-4 space-y-3 animate-fadeIn">
            {healthScore.components.map((comp) => (
              <div key={comp.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{comp.name}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                      comp.status === 'Completed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300' :
                      comp.status === 'In Progress' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300' :
                      'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                    }`}>
                      {comp.status}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{comp.score}/100</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      comp.score >= 80 ? 'bg-emerald-500' : (comp.score >= 50 ? 'bg-indigo-500' : (comp.score > 0 ? 'bg-amber-500' : 'bg-slate-400'))
                    }`}
                    style={{ width: `${comp.score}%` }}
                  />
                </div>

                {comp.findings && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                    {comp.findings}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
