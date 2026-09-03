'use client';

import React, { useState } from 'react';
import { InfraProfile } from '@/features/architecture/types';
import {
  Server,
  Cloud,
  DollarSign,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface InfrastructureViewProps {
  profiles: InfraProfile[];
}

export const InfrastructureView: React.FC<InfrastructureViewProps> = ({ profiles }) => {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(profiles[0]?.id || 'dev');
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) || profiles[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Cloud Infrastructure Topology & Cost Simulation</h3>
          <p className="text-xs text-slate-500">
            Compare resource allocation, high availability tiers, and estimated monthly AWS/Cloudflare OPEX.
          </p>
        </div>

        {/* Profile Switcher Buttons */}
        <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
          {profiles.map((prof) => (
            <button
              key={prof.id}
              onClick={() => setSelectedProfileId(prof.id)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedProfileId === prof.id
                  ? 'bg-white text-indigo-600 shadow-2xs font-black'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {prof.name}
            </button>
          ))}
        </div>
      </div>

      {activeProfile && (
        <>
          {/* Top 4 Infrastructure KPI Panels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Estimated Cost</span>
              <div className="text-2xl font-black text-emerald-600">{activeProfile.monthly_cost}</div>
              <p className="text-[10px] text-slate-400">Total compute + database OPEX</p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Target Availability</span>
              <div className="text-2xl font-black text-indigo-600">{activeProfile.availability}</div>
              <p className="text-[10px] text-slate-400">Multi-region SLA guarantee</p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Elastic Scalability</span>
              <div className="text-sm font-bold text-slate-900 line-clamp-1 mt-1.5">{activeProfile.scalability}</div>
              <p className="text-[10px] text-slate-400">ECS container auto-scaling</p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Security Rating</span>
              <div className="text-sm font-bold text-purple-600 line-clamp-1 mt-1.5">{activeProfile.security}</div>
              <p className="text-[10px] text-slate-400">End-to-end encryption & WAF</p>
            </div>
          </div>

          {/* Detailed Resource Breakdown Grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100">
              Provisioned Cloud Services & Workloads
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeProfile.components.map((comp, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100/70 transition-colors space-y-2 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{comp.name}</span>
                      <span className="text-xs font-black text-emerald-600">{comp.cost}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-mono">{comp.service}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-[10px] text-slate-400">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>Provisioned & Health Checked</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
