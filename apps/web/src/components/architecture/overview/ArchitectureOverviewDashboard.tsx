'use client';

import React from 'react';
import { ArchitectureData } from '@/features/architecture/types';
import {
  Cpu,
  Database,
  Server,
  Layers,
  Sparkles,
  ShieldCheck,
  Zap,
  Calendar,
  ArrowRight,
  Code,
  Share2,
} from 'lucide-react';

interface ArchitectureOverviewDashboardProps {
  architecture: ArchitectureData;
  onNavigateTab?: (tab: string) => void;
  className?: string;
}

export const ArchitectureOverviewDashboard: React.FC<ArchitectureOverviewDashboardProps> = ({
  architecture,
  onNavigateTab,
  className = '',
}) => {
  const { architecture_score, project_name, version, summary, tech_stack, generated_date, last_updated } =
    architecture;

  const stackItems = [
    { key: 'frontend', title: 'Frontend Layer', item: tech_stack.frontend, icon: Layers, color: 'indigo' },
    { key: 'backend', title: 'Backend Microservices', item: tech_stack.backend, icon: Server, color: 'blue' },
    { key: 'database', title: 'Relational Database', item: tech_stack.database, icon: Database, color: 'emerald' },
    { key: 'cache', title: 'Cache & Queue', item: tech_stack.cache, icon: Zap, color: 'amber' },
    { key: 'vectordb', title: 'Vector Semantic Store', item: tech_stack.vectordb, icon: Cpu, color: 'purple' },
    { key: 'ai_engine', title: 'AI & Multi-Agent Tier', item: tech_stack.ai_engine, icon: Sparkles, color: 'rose' },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Top Banner */}
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              {version || 'v1.0 Production Architecture'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {project_name} — Technical Architecture
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">{summary}</p>
          </div>

          {/* Architecture Score Gauge */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/30 border-4 border-emerald-400 text-white font-black text-xl shadow-inner">
              {architecture_score}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                Architecture Quality
              </span>
              <span className="text-sm font-extrabold text-white">Production Ready</span>
              <span className="text-[11px] text-emerald-300 block mt-0.5">SOC2 & Multi-AZ Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Tech Stack Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Recommended Enterprise Stack
          </h3>
          <span className="text-xs text-slate-500 font-semibold">Updated {last_updated}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stackItems.map(({ key, title, item, icon: Icon, color }) => (
            <div
              key={key}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{title}</span>
                  <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <h4 className="text-base font-black text-slate-900">{item?.name || 'FastAPI'}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{item?.description}</p>
              </div>

              {item?.version && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>Target Version:</span>
                  <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                    {item.version}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Quick Launchpad to Deep Explores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <button
          onClick={() => onNavigateTab && onNavigateTab('database')}
          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 hover:shadow-xs transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block group-hover:text-indigo-600">
                Database Schema Explorer
              </span>
              <span className="text-[11px] text-slate-500">
                {architecture.database_tables.length} relational tables
              </span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('apis')}
          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 hover:shadow-xs transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block group-hover:text-indigo-600">
                Swagger-Style API Explorer
              </span>
              <span className="text-[11px] text-slate-500">
                {architecture.api_endpoints.length} REST endpoints
              </span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onNavigateTab && onNavigateTab('er_diagram')}
          className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 hover:shadow-xs transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block group-hover:text-indigo-600">
                Interactive ER Diagram
              </span>
              <span className="text-[11px] text-slate-500">Mermaid visual topology</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </button>
      </div>
    </div>
  );
};
