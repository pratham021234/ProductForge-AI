'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ValidationTrendsResponse, TrendPoint } from '@/hooks/useIdeaValidation';
import { TrendingUp, TrendingDown, ShieldAlert, Sparkles, Activity, Layers } from 'lucide-react';

interface ValidationTrendChartProps {
  trends?: ValidationTrendsResponse;
  isLoading?: boolean;
}

type MetricKey = 'validation_score' | 'market_score' | 'demand_score' | 'risk_score' | 'pain_score';

export const ValidationTrendChart: React.FC<ValidationTrendChartProps> = ({
  trends,
  isLoading = false,
}) => {
  const [activeMetric, setActiveMetric] = useState<MetricKey>('validation_score');

  const metricConfigs: Record<
    MetricKey,
    { label: string; stroke: string; fill: string; gradientId: string; description: string }
  > = {
    validation_score: {
      label: 'Overall Validation',
      stroke: '#6366f1', // Indigo
      fill: '#6366f1',
      gradientId: 'colorValidation',
      description: 'Composite viability tracking over iteration snapshots',
    },
    market_score: {
      label: 'Market Opportunity',
      stroke: '#06b6d4', // Cyan
      fill: '#06b6d4',
      gradientId: 'colorMarket',
      description: 'Addressable TAM & willingness-to-pay progression',
    },
    demand_score: {
      label: 'Customer Demand',
      stroke: '#10b981', // Emerald
      fill: '#10b981',
      gradientId: 'colorDemand',
      description: 'Inbound signal intensity & waitlist validation appetite',
    },
    pain_score: {
      label: 'Problem Severity',
      stroke: '#8b5cf6', // Purple
      fill: '#8b5cf6',
      gradientId: 'colorPain',
      description: 'Workflow friction urgency & daily frequency',
    },
    risk_score: {
      label: 'Failure Risk',
      stroke: '#f43f5e', // Rose
      fill: '#f43f5e',
      gradientId: 'colorRisk',
      description: 'Execution complexity & barrier mitigation',
    },
  };

  const currentConfig = metricConfigs[activeMetric];

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs animate-pulse">
        <div className="h-6 w-44 bg-slate-200 rounded-md mb-4" />
        <div className="h-64 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  const points = trends?.points || [];

  // Fallback point if only 1 version exists
  const chartData =
    points.length === 1
      ? [
          { ...points[0], versionLabel: `v${points[0].version} (Initial)` },
          { ...points[0], versionLabel: `v${points[0].version} (Current)` },
        ]
      : points.map((p) => ({
          ...p,
          versionLabel: `v${p.version}`,
        }));

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Validation Trends Analytics</h3>
            {trends && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {trends.total_versions} Versions Recorded
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">{currentConfig.description}</p>
        </div>

        {/* Top Improvement Stats */}
        {trends && (
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-700 font-semibold border border-emerald-100">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Score Improvement: +{trends.score_improvement_percentage}%</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-700 font-semibold border border-indigo-100">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" />
              <span>Risk Reduction: -{trends.risk_reduction_percentage}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Metric Selector Tabs */}
      <div className="flex flex-wrap gap-2 pt-4 pb-2">
        {(Object.keys(metricConfigs) as MetricKey[]).map((key) => {
          const cfg = metricConfigs[key];
          const isSelected = activeMetric === key;
          return (
            <button
              key={key}
              onClick={() => setActiveMetric(key)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={currentConfig.gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={currentConfig.fill} stopOpacity={0.35} />
                <stop offset="95%" stopColor={currentConfig.fill} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="versionLabel"
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <YAxis
              domain={[0, 100]}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as TrendPoint & { versionLabel?: string };
                  return (
                    <div className="rounded-xl bg-slate-900 px-3.5 py-2.5 shadow-xl text-white text-xs border border-slate-800">
                      <div className="font-bold text-indigo-300">
                        Version {data.version} ({data.date})
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-4">
                        <span className="text-slate-400">{currentConfig.label}:</span>
                        <span className="font-bold text-white text-sm">
                          {data[activeMetric]} / 100
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        Confidence: {Math.round((data.confidence || 0.9) * 100)}%
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey={activeMetric}
              stroke={currentConfig.stroke}
              strokeWidth={2.5}
              fillOpacity={1}
              fill={`url(#${currentConfig.gradientId})`}
              dot={{ stroke: currentConfig.stroke, strokeWidth: 2, r: 4, fill: '#ffffff' }}
              activeDot={{ r: 6, stroke: currentConfig.stroke, strokeWidth: 2, fill: '#ffffff' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
