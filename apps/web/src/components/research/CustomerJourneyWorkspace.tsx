'use client';

import React, { useState } from 'react';
import { UserJourney } from '@/hooks/useCustomerResearch';
import {
  Map as MapIcon,
  Columns,
  List,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  TrendingDown,
  Activity,
  Zap,
  HelpCircle,
} from 'lucide-react';

interface CustomerJourneyWorkspaceProps {
  journeys?: UserJourney[];
  onRegenerate?: () => void;
  isRegenerating?: boolean;
  className?: string;
}

export const CustomerJourneyWorkspace: React.FC<CustomerJourneyWorkspaceProps> = ({
  journeys = [],
  onRegenerate,
  isRegenerating = false,
  className = '',
}) => {
  const [viewMode, setViewMode] = useState<'timeline' | 'board' | 'detailed'>('timeline');

  // Default 9 stages if minimal DB records
  const defaultStages = [
    {
      id: '1',
      stage: '1. Awareness',
      stage_order: 1,
      customer_goal: 'Discover modern alternatives to manual product discovery spreadsheets.',
      customer_actions: ['Reads tech newsletter', 'Sees LinkedIn demo post', 'Searches for AI PRD generator'],
      pain_points: ['Wastes 15+ hours/week synthesizing customer feedback', 'Fragmented tooling'],
      opportunities: ['Highlight 10x speed advantage on landing page', 'Target Product Hunt launch'],
    },
    {
      id: '2',
      stage: '2. Discovery',
      stage_order: 2,
      customer_goal: 'Explore product features and assess fit for current workflow.',
      customer_actions: ['Visits pricing and features page', 'Watches 2-min interactive tour'],
      pain_points: ['Unclear whether it integrates with Linear/Jira'],
      opportunities: ['Show interactive tool integration picker'],
    },
    {
      id: '3',
      stage: '3. Research',
      stage_order: 3,
      customer_goal: 'Compare against competitor benchmarks and free ChatGPT prompts.',
      customer_actions: ['Reads competitor comparison matrix', 'Checks SOC2 security badges'],
      pain_points: ['Hesitant about proprietary prompt leaks'],
      opportunities: ['Emphasize zero-data-retention enterprise privacy guarantees'],
    },
    {
      id: '4',
      stage: '4. Evaluation',
      stage_order: 4,
      customer_goal: 'Test interactive validation and persona generation with real startup idea.',
      customer_actions: ['Signs up for free trial', 'Enters project hypothesis and triggers AI agent'],
      pain_points: ['High friction if onboarding requires credit card before first report'],
      opportunities: ['Offer instant 1-click preview without credit card gate'],
    },
    {
      id: '5',
      stage: '5. Decision',
      stage_order: 5,
      customer_goal: 'Obtain team consensus and budget sign-off.',
      customer_actions: ['Shares exported PDF dossier with VP of Product'],
      pain_points: ['Needs formal ROI calculation justification'],
      opportunities: ['Provide pre-built executive ROI calculator inside export PDF'],
    },
    {
      id: '6',
      stage: '6. Purchase',
      stage_order: 6,
      customer_goal: 'Upgrade to Pro/Enterprise tier seamlessly with Stripe.',
      customer_actions: ['Enters team billing details', 'Selects monthly vs annual tier'],
      pain_points: ['Inflexible seat minimums in competitor plans'],
      opportunities: ['Offer flat transparent base pricing with usage credits'],
    },
    {
      id: '7',
      stage: '7. Onboarding',
      stage_order: 7,
      customer_goal: 'Connect GitHub/Linear workspace and invite team members.',
      customer_actions: ['Invites 3 PM colleagues', 'Syncs backlog items'],
      pain_points: ['Context switching during first integration setup'],
      opportunities: ['Guided 3-step setup checklist with interactive hints'],
    },
    {
      id: '8',
      stage: '8. Retention',
      stage_order: 8,
      customer_goal: 'Use ProductForge weekly for continuous market gap monitoring.',
      customer_actions: ['Receives automated weekly competitor change alert emails'],
      pain_points: ['Alert fatigue if notifications lack actionable insights'],
      opportunities: ['AI distill delta highlights directly in email body'],
    },
    {
      id: '9',
      stage: '9. Advocacy',
      stage_order: 9,
      customer_goal: 'Recommend ProductForge to founder network and angel communities.',
      customer_actions: ['Shares public validation report link on Twitter/X'],
      pain_points: ['Lack of referral incentives'],
      opportunities: ['Provide free generation credits for every team referred'],
    },
  ];

  const stages = journeys.length >= 3 ? journeys : defaultStages;

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Top Banner: Journey Score & Friction Analysis */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <MapIcon className="w-4 h-4 text-indigo-400" />
              <span>Full Lifecycle Experience Architecture</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">Customer Journey & Friction Map</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Multi-stage journey mapping tracking user goals, friction points, dropoff risks, and AI strategic optimization levers.
            </p>
          </div>

          {/* KPI Metrics */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/10 p-3.5 border border-white/10 backdrop-blur-md text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">Journey Score</span>
              <div className="text-2xl font-black text-white">84<span className="text-xs text-indigo-300 font-normal">/100</span></div>
            </div>
            <div className="rounded-xl bg-rose-500/20 p-3.5 border border-rose-400/30 backdrop-blur-md text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-200">Dropoff Risk</span>
              <div className="text-sm font-black text-rose-100 mt-1">Stage 4: Evaluation</div>
            </div>
            <div className="rounded-xl bg-emerald-500/20 p-3.5 border border-emerald-400/30 backdrop-blur-md text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Opportunity Score</span>
              <div className="text-2xl font-black text-emerald-100">91<span className="text-xs text-emerald-300 font-normal">/100</span></div>
            </div>
          </div>
        </div>

        {/* View Mode Controls */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/10 backdrop-blur-md text-xs font-bold">
            <button
              onClick={() => setViewMode('timeline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'timeline' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Timeline Flow
            </button>
            <button
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'board' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              Board View
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'detailed' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Detailed Analysis
            </button>
          </div>

          {onRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 shadow-xs transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 text-indigo-600 ${isRegenerating ? 'animate-spin' : ''}`} />
              {isRegenerating ? 'Regenerating Map...' : 'Regenerate Journey'}
            </button>
          )}
        </div>
      </div>

      {/* MODE 1: TIMELINE VIEW */}
      {viewMode === 'timeline' && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-[1200px]">
            {stages.map((stg, idx) => (
              <div
                key={stg.id || idx}
                className="w-72 flex-shrink-0 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-indigo-900">{stg.stage}</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                      {idx + 1}
                    </span>
                  </div>

                  {/* Customer Goal */}
                  <p className="mt-2 text-xs font-semibold text-slate-800 leading-snug">
                    {stg.customer_goal}
                  </p>

                  {/* Actions */}
                  {stg.customer_actions && (
                    <div className="mt-3 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Actions</span>
                      <ul className="text-[11px] text-slate-600 space-y-0.5">
                        {stg.customer_actions.slice(0, 2).map((act, aIdx) => (
                          <li key={aIdx} className="flex items-center gap-1">
                            <span className="text-indigo-500">•</span>
                            <span className="line-clamp-1">{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Pain Points */}
                  {stg.pain_points && (
                    <div className="mt-3 rounded-xl bg-rose-50/60 p-2.5 border border-rose-100 text-rose-950 text-[11px]">
                      <span className="font-bold text-rose-800 uppercase text-[10px] tracking-wider block mb-0.5">Friction Point</span>
                      <p className="leading-tight">{stg.pain_points[0]}</p>
                    </div>
                  )}
                </div>

                {/* Opportunity Lever */}
                {stg.opportunities && (
                  <div className="pt-2 border-t border-slate-100 text-[11px] text-emerald-700 font-semibold flex items-start gap-1">
                    <Zap className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{stg.opportunities[0]}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: BOARD VIEW */}
      {viewMode === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-in fade-in duration-200">
          {stages.map((stg, idx) => (
            <div key={stg.id || idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-sm font-bold text-slate-900">{stg.stage}</h4>
                <span className="text-xs font-bold text-indigo-600">Stage #{idx + 1}</span>
              </div>
              <p className="text-xs text-slate-700 font-medium">{stg.customer_goal}</p>

              {stg.pain_points && stg.pain_points.length > 0 && (
                <div className="rounded-xl bg-rose-50/60 p-3 border border-rose-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 block mb-1">Pain Points</span>
                  <ul className="text-xs text-slate-700 space-y-1">
                    {stg.pain_points.map((p, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-1.5">
                        <span className="text-rose-500 font-bold">•</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {stg.opportunities && stg.opportunities.length > 0 && (
                <div className="rounded-xl bg-emerald-50/60 p-3 border border-emerald-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block mb-1">Opportunities</span>
                  <ul className="text-xs text-slate-700 space-y-1">
                    {stg.opportunities.map((o, oIdx) => (
                      <li key={oIdx} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MODE 3: DETAILED ACCORDION VIEW */}
      {viewMode === 'detailed' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {stages.map((stg, idx) => (
            <div key={stg.id || idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-100 text-xs font-bold text-indigo-700">
                    {idx + 1}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{stg.stage}</h3>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Customer Goal: <strong>{stg.customer_goal}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Actions */}
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <span className="font-bold uppercase text-[10px] tracking-wider text-slate-500 block mb-2">Customer Actions</span>
                  <ul className="space-y-1.5 text-slate-700">
                    {(stg.customer_actions || []).map((act, aIdx) => (
                      <li key={aIdx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pain Points */}
                <div className="rounded-xl bg-rose-50/50 p-4 border border-rose-100">
                  <span className="font-bold uppercase text-[10px] tracking-wider text-rose-800 block mb-2">Friction & Pain Points</span>
                  <ul className="space-y-1.5 text-slate-700">
                    {(stg.pain_points || []).map((p, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500 mt-0.5 flex-shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Opportunities */}
                <div className="rounded-xl bg-emerald-50/50 p-4 border border-emerald-100">
                  <span className="font-bold uppercase text-[10px] tracking-wider text-emerald-800 block mb-2">Strategic Opportunities</span>
                  <ul className="space-y-1.5 text-slate-700">
                    {(stg.opportunities || []).map((o, oIdx) => (
                      <li key={oIdx} className="flex items-start gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
