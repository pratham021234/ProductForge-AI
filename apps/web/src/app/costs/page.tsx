'use client';

import React from 'react';
import Link from 'next/link';
import {
  DollarSign,
  ArrowRight,
  TrendingUp,
  Users,
  Server,
  Calendar,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function GlobalCostsPage() {
  const financialModels = [
    {
      id: 'default-project-id',
      project_name: 'ProductForge Enterprise Platform',
      mvp_budget: '$12,500',
      timeline: '4 Months',
      team: '2 Senior Fullstack/AI',
      monthly_opex: '$120 / mo',
      confidence: 85,
    },
    {
      id: 'default-project-id',
      project_name: 'Real Estate CRM AI',
      mvp_budget: '$8,900',
      timeline: '3 Months',
      team: '1 Fullstack Engineer',
      monthly_opex: '$85 / mo',
      confidence: 82,
    },
    {
      id: 'default-project-id',
      project_name: 'FinTech Payment Orchestrator',
      mvp_budget: '$28,000',
      timeline: '5.5 Months',
      team: '4 Engineers (Security/HA)',
      monthly_opex: '$480 / mo',
      confidence: 90,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                Financial Modeling & Cost Estimation Center
              </h1>
              <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
                Deterministic Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Development budgets, AWS/GCP/Azure cloud OPEX, headcount planning, and 3-scenario growth projections.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {financialModels.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-md">
                    MVP Budget {item.mvp_budget}
                  </span>
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                    Confidence: {item.confidence}%
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                    {item.project_name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 font-medium">{item.team}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Timeline</span>
                    <span className="font-bold text-slate-900">{item.timeline}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Cloud OPEX</span>
                    <span className="font-bold text-slate-900">{item.monthly_opex}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">3 Growth Scenarios</span>
                <Link
                  href={`/dashboard/projects/${item.id}/costs`}
                  className="inline-flex items-center gap-1 font-bold text-emerald-600 hover:text-emerald-800"
                >
                  Open Financial Model <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
