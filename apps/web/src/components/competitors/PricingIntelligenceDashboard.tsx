'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { PricingAnalysis, Competitor } from '@/hooks/useCompetitors';
import {
  DollarSign,
  Tag,
  TrendingUp,
  BarChart3,
  Sparkles,
  Search,
  CheckCircle2,
  XCircle,
  Activity,
  Layers,
} from 'lucide-react';

interface PricingIntelligenceDashboardProps {
  pricing?: PricingAnalysis;
  competitors?: Competitor[];
  className?: string;
}

export const PricingIntelligenceDashboard: React.FC<PricingIntelligenceDashboardProps> = ({
  pricing,
  competitors = [],
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const distributionData = [
    { name: 'Free Tier', count: 1, color: '#38bdf8' },
    { name: 'Starter ($15-$29)', count: 3, color: '#10b981' },
    { name: 'Pro ($49-$79)', count: 4, color: '#6366f1' },
    { name: 'Enterprise ($99+)', count: 2, color: '#8b5cf6' },
  ];

  const filteredCompetitors = competitors.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.pricing_tier && c.pricing_tier.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className={`space-y-8 ${className}`}>
      {/* KPI Benchmark Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Lowest Price */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Lowest Entry</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{pricing?.lowest_price || '$15/mo'}</div>
          <p className="text-xs text-slate-500 mt-1">Starter entry tier baseline</p>
        </div>

        {/* Average Price */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Average Market Price</span>
            <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Tag className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-3xl font-black text-indigo-950">{pricing?.average_price || '$39/mo'}</div>
          <p className="text-xs text-indigo-700/80 mt-1">Across all standard tiers</p>
        </div>

        {/* Median Price */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Median Midpoint</span>
            <div className="p-1.5 rounded-lg bg-purple-50 text-purple-600">
              <BarChart3 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{pricing?.median_price || '$35/mo'}</div>
          <p className="text-xs text-slate-500 mt-1">Market equilibrium anchor</p>
        </div>

        {/* Highest Price */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Enterprise Max</span>
            <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900">{pricing?.highest_price || '$149/mo'}</div>
          <p className="text-xs text-slate-500 mt-1">Custom enterprise upper cap</p>
        </div>
      </div>

      {/* Middle Grid: Strategic Insights & Distribution Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strategic AI Pricing Synthesis */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-900 pb-2 border-b border-slate-100">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>AI Strategic Pricing Insights</span>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">Pricing Model Summary</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {pricing?.pricing_summary ||
                  'Incumbents heavily penalize scaling teams with per-seat billing and locked annual contracts. A hybrid usage tier with autonomous AI credits provides superior pricing elasticity.'}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50/50 p-4 border border-emerald-100 text-emerald-950">
              <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">Target Pricing Wedge</h4>
              <p className="text-xs leading-relaxed">
                Position entry tier at <strong>$29/mo</strong> with unlimited seats and charge <strong>$79/mo</strong> for dedicated autonomous multi-agent pipelines to capture 40%+ gross margins.
              </p>
            </div>
          </div>
        </div>

        {/* Pricing Segment Distribution Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
              <BarChart3 className="w-4 h-4 text-slate-500" />
              <span>Market Segment Distribution</span>
            </div>
            <span className="text-xs font-semibold text-slate-400">By Tier Density</span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-xl bg-slate-900 px-3 py-2 text-white text-xs shadow-lg">
                          <div className="font-bold">{data.name}</div>
                          <div className="text-indigo-300">{data.count} Competitors Offering</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Competitor Pricing Comparison Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Competitor Pricing Breakdown</h3>
            <p className="text-xs text-slate-500">Extracted subscription tiers and trial terms</p>
          </div>

          <div className="relative w-64">
            <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search pricing..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Competitor</th>
                <th className="px-6 py-3.5">Pricing Tier</th>
                <th className="px-6 py-3.5">Model</th>
                <th className="px-6 py-3.5 text-center">Free Trial</th>
                <th className="px-6 py-3.5 text-center">Freemium</th>
                <th className="px-6 py-3.5 text-right">Target Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredCompetitors.map((comp) => (
                <tr key={comp.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">{comp.name}</td>
                  <td className="px-6 py-4 font-black text-indigo-600">{comp.pricing_tier || '$29 - $99/mo'}</td>
                  <td className="px-6 py-4 text-slate-600">Per-user Monthly / Annual</td>
                  <td className="px-6 py-4 text-center">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-xs font-semibold text-slate-500">Yes</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {comp.market_position || 'Mid-Market'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
