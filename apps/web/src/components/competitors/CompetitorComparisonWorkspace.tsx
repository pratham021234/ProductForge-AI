'use client';

import React, { useState } from 'react';
import {
  CompetitorComparisonResponse,
  Competitor,
} from '@/hooks/useCompetitors';
import {
  GitCompare,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Award,
  DollarSign,
  ShieldAlert,
  Layers,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface CompetitorComparisonWorkspaceProps {
  comparison?: CompetitorComparisonResponse;
  allCompetitors?: Competitor[];
  selectedIds?: string[];
  onToggleCompetitor?: (id: string) => void;
  isLoading?: boolean;
}

export const CompetitorComparisonWorkspace: React.FC<CompetitorComparisonWorkspaceProps> = ({
  comparison,
  allCompetitors = [],
  selectedIds = [],
  onToggleCompetitor,
  isLoading = false,
}) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'features' | 'pricing' | 'swot' | 'recommendations'>('overview');

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs animate-pulse space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-3 gap-6">
          <div className="h-64 bg-slate-100 rounded-xl" />
          <div className="h-64 bg-slate-100 rounded-xl" />
          <div className="h-64 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!comparison) return null;

  const { competitors, features, pricing, swot, ai_recommendation } = comparison;

  const renderFeatureStatus = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'supported':
        return (
          <div className="flex items-center justify-center gap-1 text-emerald-600 font-bold">
            <CheckCircle2 className="w-4 h-4 fill-emerald-100" />
            <span className="text-xs">Supported</span>
          </div>
        );
      case 'partial':
        return (
          <div className="flex items-center justify-center gap-1 text-amber-600 font-semibold">
            <HelpCircle className="w-4 h-4" />
            <span className="text-xs">Partial</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center gap-1 text-slate-300">
            <XCircle className="w-4 h-4" />
            <span className="text-xs text-slate-400">Missing</span>
          </div>
        );
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md space-y-8">
      {/* Header & Competitor Selector Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Side-by-Side Competitor Comparison</h2>
              <p className="text-xs text-slate-500">In-depth feature matrix, pricing parity, and SWOT intelligence</p>
            </div>
          </div>
        </div>

        {/* Competitor Selector Pills */}
        {allCompetitors.length > 0 && onToggleCompetitor && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Comparing:</span>
            {allCompetitors.map((c) => {
              const isSelected = competitors.some((comp) => comp.competitor_id === c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => onToggleCompetitor(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-300/50'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-100/80 max-w-fit text-xs font-bold">
        <button
          onClick={() => setActiveSection('overview')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSection === 'overview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. Overview Comparison
        </button>
        <button
          onClick={() => setActiveSection('features')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSection === 'features' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. Feature-by-Feature Matrix ({features.length})
        </button>
        <button
          onClick={() => setActiveSection('pricing')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSection === 'pricing' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          3. Pricing Tiers
        </button>
        <button
          onClick={() => setActiveSection('swot')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSection === 'swot' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          4. SWOT Strength Analysis
        </button>
        <button
          onClick={() => setActiveSection('recommendations')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeSection === 'recommendations' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          5. AI Strategic Recommendations
        </button>
      </div>

      {/* SECTION 1: OVERVIEW */}
      {activeSection === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {competitors.map((comp) => (
            <div
              key={comp.competitor_id}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{comp.name}</h3>
                  <span className="text-[11px] font-bold rounded-full px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {comp.market_position}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{comp.ai_summary}</p>
              </div>

              <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">Threat Level:</span>
                  <span className="font-bold text-rose-600">{comp.threat_level}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">Strength Score:</span>
                  <span className="font-bold text-indigo-600">{comp.strength_score}/100</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">Pricing Tier:</span>
                  <span className="font-bold text-slate-900">{comp.pricing_tier}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-50">
                  <span className="text-slate-500">Company Size:</span>
                  <span className="font-medium text-slate-800">{comp.company_size}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Target Segment:</span>
                  <span className="font-medium text-slate-800">{comp.target_market}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 2: FEATURE MATRIX TABLE */}
      {activeSection === 'features' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs animate-in fade-in duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 min-w-[220px]">Capability / Feature</th>
                  {competitors.map((comp) => (
                    <th key={comp.competitor_id} className="px-6 py-4 text-center font-bold text-slate-900 min-w-[160px]">
                      {comp.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {features.map((feat, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <div>{feat.feature_name}</div>
                      <span className="text-[10px] text-slate-400 font-normal">{feat.category}</span>
                    </td>
                    {competitors.map((comp) => (
                      <td key={comp.competitor_id} className="px-6 py-4 text-center">
                        {renderFeatureStatus(feat.support_by_competitor[comp.name] || 'missing')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: PRICING TIERS */}
      {activeSection === 'pricing' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {pricing.map((p) => (
            <div
              key={p.competitor_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">{p.name}</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Monthly Plan:</span>
                  <span className="text-sm font-black text-slate-900">{p.monthly_price}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Annual Plan:</span>
                  <span className="text-sm font-bold text-slate-700">{p.annual_price}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Enterprise Tier:</span>
                  <span className="text-sm font-bold text-indigo-600">{p.enterprise_price}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">Free Trial:</span>
                  <span className="font-semibold text-emerald-600">{p.free_trial ? 'Available (14 Days)' : 'No'}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500">Freemium Tier:</span>
                  <span className="font-semibold text-slate-700">{p.freemium ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: SWOT STRENGTH ANALYSIS */}
      {activeSection === 'swot' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
          {swot.map((s) => (
            <div key={s.competitor_id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">{s.name}</h3>

              {/* Strengths */}
              <div className="rounded-xl bg-emerald-50/50 p-3 border border-emerald-100 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Strengths</span>
                <ul className="space-y-1 text-xs text-slate-700">
                  {s.strengths.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="rounded-xl bg-rose-50/50 p-3 border border-rose-100 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800">Weaknesses</span>
                <ul className="space-y-1 text-xs text-slate-700">
                  {s.weaknesses.map((wk, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-rose-500 font-bold">•</span>
                      <span>{wk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Opportunities & Threats */}
              <div className="rounded-xl bg-indigo-50/50 p-3 border border-indigo-100 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800">Vulnerabilities & Moats</span>
                <p className="text-xs text-slate-600 leading-snug">{s.opportunities[0]}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 5: AI RECOMMENDATIONS */}
      {activeSection === 'recommendations' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Key Winners Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-purple-50 p-4 border border-purple-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Best Overall</span>
              <div className="text-base font-black text-purple-950 mt-1">{ai_recommendation.best_overall}</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4 border border-emerald-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Best Value</span>
              <div className="text-base font-black text-emerald-950 mt-1">{ai_recommendation.best_value}</div>
            </div>
            <div className="rounded-2xl bg-indigo-50 p-4 border border-indigo-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Best Enterprise</span>
              <div className="text-base font-black text-indigo-950 mt-1">{ai_recommendation.best_enterprise}</div>
            </div>
            <div className="rounded-2xl bg-rose-50 p-4 border border-rose-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Primary Rival</span>
              <div className="text-base font-black text-rose-950 mt-1">{ai_recommendation.biggest_competitor}</div>
            </div>
          </div>

          {/* Strategic Synthesis Card */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Strategic Opportunity Wedge</span>
            </div>
            <p className="text-sm font-medium leading-relaxed">{ai_recommendation.market_opportunity}</p>
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-300">
              <strong className="text-white">Recommended Action:</strong> {ai_recommendation.strategic_takeaway}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
