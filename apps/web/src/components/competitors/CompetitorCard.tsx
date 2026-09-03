'use client';

import React, { useState } from 'react';
import { Competitor } from '@/hooks/useCompetitors';
import {
  ExternalLink,
  ShieldAlert,
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  GitCompare,
  DollarSign,
  Globe,
  Plus,
  Check,
} from 'lucide-react';

interface CompetitorCardProps {
  competitor: Competitor;
  isSelectedForCompare?: boolean;
  onToggleCompare?: (competitor: Competitor) => void;
  onViewDetails?: (competitor: Competitor) => void;
  className?: string;
}

export const CompetitorCard: React.FC<CompetitorCardProps> = ({
  competitor,
  isSelectedForCompare = false,
  onToggleCompare,
  onViewDetails,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getThreatBadge = (level?: string) => {
    switch (level?.toLowerCase()) {
      case 'critical':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'high':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  const getPositionBadge = (pos?: string) => {
    switch (pos?.toLowerCase()) {
      case 'leader':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'challenger':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'niche':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Generate initials logo avatar
  const initials = competitor.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const strength = competitor.strength_score || 78;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border bg-white/90 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-md ${
        isSelectedForCompare
          ? 'border-indigo-500 ring-2 ring-indigo-400/50 bg-indigo-50/20'
          : 'border-slate-200/80 hover:border-slate-300'
      } ${className}`}
    >
      <div>
        {/* Card Header: Avatar, Name, Position & Threat */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Logo Avatar */}
            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 font-bold text-white shadow-xs text-sm">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-950 transition-colors">
                  {competitor.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 line-clamp-1">
                {competitor.category || competitor.tagline || 'SaaS Solution'}
              </p>
            </div>
          </div>

          {/* Threat Pill */}
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getThreatBadge(
              competitor.threat_level
            )}`}
          >
            <ShieldAlert className="w-3 h-3 text-current" />
            {competitor.threat_level || 'Medium'} Threat
          </span>
        </div>

        {/* Tagline / Subtitle */}
        {competitor.tagline && (
          <p className="mt-3 text-xs italic text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            "{competitor.tagline}"
          </p>
        )}

        {/* Metrics Grid: Position, Pricing, Strength */}
        <div className="mt-4 grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-center">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Position</span>
            <div className="text-xs font-bold text-slate-800">
              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] border ${getPositionBadge(competitor.market_position)}`}>
                {competitor.market_position || 'Challenger'}
              </span>
            </div>
          </div>

          <div className="space-y-0.5 border-x border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pricing</span>
            <div className="text-xs font-bold text-slate-900 truncate px-1">
              {competitor.pricing_tier || '$29 - $99/mo'}
            </div>
          </div>

          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Strength</span>
            <div className="text-xs font-black text-indigo-600 flex items-center justify-center gap-1">
              <Activity className="w-3 h-3 text-indigo-500" />
              {strength}/100
            </div>
          </div>
        </div>

        {/* AI Summary */}
        <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-3">
          {competitor.description ||
            `Established competitor with specialized feature coverage in ${
              competitor.category || 'workflows'
            }.`}
        </p>
      </div>

      {/* Footer Actions & Expand Drawer */}
      <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          {competitor.website && (
            <a
              href={competitor.website.startsWith('http') ? competitor.website : `https://${competitor.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              Website
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {onToggleCompare && (
              <button
                onClick={() => onToggleCompare(competitor)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-2xs ${
                  isSelectedForCompare
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isSelectedForCompare ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isSelectedForCompare ? 'Selected' : 'Compare'}</span>
              </button>
            )}

            {onViewDetails && (
              <button
                onClick={() => onViewDetails(competitor)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Details
              </button>
            )}
          </div>
        </div>

        {/* Expand Analysis Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex w-full items-center justify-between text-[11px] font-semibold text-slate-500 hover:text-indigo-600 pt-1"
        >
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            Quick SWOT & AI Intel
          </span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {isExpanded && (
          <div className="rounded-xl bg-slate-50/90 p-3 text-xs text-slate-700 border border-slate-200/60 animate-in fade-in slide-in-from-top-1 duration-200 space-y-2">
            <div>
              <span className="font-bold text-emerald-800 uppercase text-[10px] tracking-wider">Top Advantage</span>
              <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                Deep integrations with enterprise ecosystems and established brand recognition.
              </p>
            </div>
            <div>
              <span className="font-bold text-rose-800 uppercase text-[10px] tracking-wider">Exploitable Flaw</span>
              <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                Lacks real-time autonomous AI synthesis; complex setup hurdles for agile teams.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
