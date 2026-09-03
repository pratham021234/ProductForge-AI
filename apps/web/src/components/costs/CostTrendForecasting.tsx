'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { MonthlyTrendItem } from '@/features/costs/types';
import { TrendingUp, Activity, DollarSign } from 'lucide-react';

interface CostTrendForecastingProps {
  trends: MonthlyTrendItem[];
}

export const CostTrendForecasting: React.FC<CostTrendForecastingProps> = ({ trends }) => {
  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">12-Month Operating Expenditure (OPEX) Projections</h3>
          <p className="text-xs text-slate-500">
            Simulate monthly infrastructure, AI model token volumes, and operational costs as customer usage scales.
          </p>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Cumulative Monthly Spend Forecast ($/mo)
            </h4>
            <p className="text-[11px] text-slate-500">From MVP launch through Year 1 scale</p>
          </div>
          <TrendingUp className="w-4 h-4 text-emerald-600" />
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="aiColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="infraColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="opsColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(val) => `$${val}`} />
              <Tooltip formatter={(val: any) => formatMoney(val)} />
              <Legend />
              <Area
                type="monotone"
                dataKey="ai_usage"
                name="AI Model Usage"
                stroke="#10b981"
                fill="url(#aiColor)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="infrastructure"
                name="Cloud Hosting"
                stroke="#6366f1"
                fill="url(#infraColor)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="operations"
                name="Operations & Security"
                stroke="#f59e0b"
                fill="url(#opsColor)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
