'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { MarketGapItem } from '@/hooks/useCompetitors';
import {
  Sparkles,
  Target,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Lightbulb,
  Layers,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';

interface MarketGapVisualizationProps {
  gaps?: MarketGapItem[];
  gapScore?: number;
  className?: string;
}

export const MarketGapVisualization: React.FC<MarketGapVisualizationProps> = ({
  gaps = [],
  gapScore = 87,
  className = '',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', 'Automation', 'Analytics', 'AI Features', 'SMB Market', 'Enterprise Market'];

  // Default gaps if DB is minimal
  const displayGaps: MarketGapItem[] =
    gaps.length > 0
      ? gaps.map((g, idx) => ({
          ...g,
          market_demand: g.market_demand || (idx % 2 === 0 ? 88 : 74),
          competition_level: g.competition_level || (idx % 2 === 0 ? 25 : 40),
          category: g.category || (idx === 0 ? 'Automation' : idx === 1 ? 'Analytics' : 'AI Features'),
          recommendation: g.recommendation || (idx === 0 ? 'Build Now' : idx === 1 ? 'Build Now' : 'Build Later'),
        }))
      : [
          {
            id: '1',
            gap: 'Autonomous PRD & Architecture Generation',
            impact: 'Cuts product scoping time by 15 hours per sprint',
            opportunity_score: 92,
            category: 'Automation',
            market_demand: 92,
            competition_level: 18,
            recommendation: 'Build Now',
          },
          {
            id: '2',
            gap: 'Live Competitor Pricing & Feature Scraper',
            impact: 'Provides instant real-time market benchmark parity',
            opportunity_score: 84,
            category: 'Analytics',
            market_demand: 82,
            competition_level: 32,
            recommendation: 'Build Now',
          },
          {
            id: '3',
            gap: 'Predictive Startup Success ML Engine',
            impact: 'Helps founders and VCs de-risk product market viability',
            opportunity_score: 79,
            category: 'AI Features',
            market_demand: 76,
            competition_level: 22,
            recommendation: 'Build Now',
          },
          {
            id: '4',
            gap: 'Enterprise Self-Hosted LLM Deployment',
            impact: 'Satisfies strict on-prem security requirements',
            opportunity_score: 65,
            category: 'Enterprise Market',
            market_demand: 55,
            competition_level: 70,
            recommendation: 'Build Later',
          },
        ];

  const filteredGaps = displayGaps.filter(
    (g) => selectedCategory === 'all' || g.category?.toLowerCase() === selectedCategory.toLowerCase()
  );

  const scatterData = filteredGaps.map((g) => ({
    x: g.market_demand || 80,
    y: g.competition_level || 30,
    z: g.opportunity_score,
    name: g.gap,
    category: g.category,
    recommendation: g.recommendation,
  }));

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Top Banner: Master Gap Opportunity Score & Category Filter */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Flagship Strategic Intelligence</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">Market Gap & Opportunity Engine</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Synthesized by scanning incumbent feature voids, underserved customer segments, and unsatisfied buyer demand signals.
            </p>
          </div>

          {/* Master Gap Score Gauge */}
          <div className="flex items-center gap-4 rounded-2xl bg-white/10 p-4 border border-white/10 backdrop-blur-md">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">Opportunity Score</span>
              <div className="text-4xl font-black text-white">{gapScore}<span className="text-base text-indigo-300 font-normal">/100</span></div>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div className="text-xs space-y-0.5">
              <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> High Viability
              </span>
              <p className="text-[11px] text-slate-300">Prime market timing</p>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-2">Focus Filter:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              {cat === 'all' ? 'All Opportunities' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Quadrant Opportunity Matrix Scatter Chart */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">4-Quadrant Opportunity Matrix</h3>
            <p className="text-xs text-slate-500">Market Demand (X-Axis) vs. Competition Saturation (Y-Axis)</p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Prime Opportunity</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Build Later</span>
          </div>
        </div>

        <div className="relative h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                type="number"
                dataKey="x"
                name="Market Demand"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: 'Market Demand (Higher is better) →', position: 'insideBottomRight', offset: -10, fontSize: 11, fill: '#64748b' }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Competition Level"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: '↑ Competition Saturation', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#64748b' }}
              />
              <ZAxis type="number" dataKey="z" range={[80, 260]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-xl bg-slate-900 p-3 text-white text-xs shadow-xl max-w-xs border border-slate-800 space-y-1">
                        <div className="font-bold text-indigo-300">{data.name}</div>
                        <div className="text-[11px] text-slate-300">Category: {data.category}</div>
                        <div className="flex justify-between gap-3 text-slate-400 pt-1 border-t border-slate-800">
                          <span>Demand: {data.x}%</span>
                          <span>Competition: {data.y}%</span>
                        </div>
                        <div className="text-emerald-400 font-bold">Action: {data.recommendation}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter name="Market Gaps" data={scatterData}>
                {scatterData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.x > 70 && entry.y < 50 ? '#10b981' : '#6366f1'}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strategic Recommendation Breakdown: Build Now / Build Later / Avoid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Build Now */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 pb-2 border-b border-emerald-200/60">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Priority: Build Now</span>
          </div>
          <div className="space-y-2.5">
            {filteredGaps
              .filter((g) => g.recommendation === 'Build Now')
              .map((g) => (
                <div key={g.id} className="rounded-xl bg-white p-3.5 border border-emerald-100 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">{g.gap}</h4>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      {g.opportunity_score} pts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">{g.impact}</p>
                </div>
              ))}
          </div>
        </div>

        {/* Build Later */}
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 pb-2 border-b border-indigo-200/60">
            <Lightbulb className="w-4 h-4 text-indigo-600" />
            <span>Phase 2: Build Later</span>
          </div>
          <div className="space-y-2.5">
            {filteredGaps
              .filter((g) => g.recommendation === 'Build Later')
              .map((g) => (
                <div key={g.id} className="rounded-xl bg-white p-3.5 border border-indigo-100 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900">{g.gap}</h4>
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                      {g.opportunity_score} pts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">{g.impact}</p>
                </div>
              ))}
          </div>
        </div>

        {/* Avoid */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800 pb-2 border-b border-rose-200/60">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>High Risk / Avoid</span>
          </div>
          <div className="rounded-xl bg-white p-3.5 border border-rose-100 shadow-2xs space-y-1">
            <h4 className="text-xs font-bold text-slate-900">Generic Generic Form Builders</h4>
            <p className="text-[11px] text-slate-600">Oversaturated by Typeform & Google Forms with low pricing power.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
