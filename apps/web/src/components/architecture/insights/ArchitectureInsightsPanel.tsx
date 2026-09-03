'use client';

import React from 'react';
import { ArchitectureInsight } from '@/features/architecture/types';
import { Sparkles, Lightbulb, ShieldAlert, Cpu, Database, Server } from 'lucide-react';

interface ArchitectureInsightsPanelProps {
  insights: ArchitectureInsight[];
}

export const ArchitectureInsightsPanel: React.FC<ArchitectureInsightsPanelProps> = ({ insights }) => {
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'data layer':
        return Database;
      case 'backend performance':
        return Server;
      case 'system reliability':
        return ShieldAlert;
      default:
        return Cpu;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/80 via-white to-purple-50/80 p-5 shadow-xs space-y-1">
        <div className="flex items-center gap-2 text-indigo-900 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>AI Architecture Decision Records (ADRs)</span>
        </div>
        <h3 className="text-base font-black text-slate-900">
          Strategic Justifications, Trade-offs & Bottleneck Mitigations
        </h3>
        <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
          Synthesized by autonomous AI systems architects to explain why specific tools, databases, and patterns were selected for this venture.
        </p>
      </div>

      {/* 2-Column Insight Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {insights.map((insight) => {
          const Icon = getCategoryIcon(insight.category);

          return (
            <div
              key={insight.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                  {insight.category}
                </span>
                <div className="p-1.5 rounded-lg bg-slate-50 text-slate-500">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <h4 className="text-sm font-bold text-slate-900">{insight.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{insight.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
