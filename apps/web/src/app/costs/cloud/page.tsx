'use client';

import React from 'react';
import Link from 'next/link';
import { useCostData } from '@/features/costs/api';
import { ArrowLeft, Loader2, Server, Cloud, ShieldCheck } from 'lucide-react';

export default function StandaloneCloudComparisonPage() {
  const projectId = 'default-project-id';
  const { data: costData, isLoading } = useCostData(projectId);

  if (isLoading || !costData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  const providers = [
    { key: 'aws', name: 'Amazon Web Services (AWS)', monthly: '$120 / mo', annual: '$1,440 / yr', color: 'border-amber-300 bg-amber-50/20' },
    { key: 'gcp', name: 'Google Cloud Platform (GCP)', monthly: '$115 / mo', annual: '$1,380 / yr', color: 'border-blue-300 bg-blue-50/20' },
    { key: 'azure', name: 'Microsoft Azure', monthly: '$128 / mo', annual: '$1,536 / yr', color: 'border-indigo-300 bg-indigo-50/20' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 p-8 space-y-6 max-w-7xl mx-auto">
      <Link
        href="/costs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Cost Center
      </Link>
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900">Multi-Cloud Infrastructure Cost Comparison</h1>
        <p className="text-xs text-slate-500">Side-by-side normalized infrastructure costing across AWS, GCP, and Azure.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {providers.map((p) => (
          <div key={p.key} className={`rounded-2xl border p-6 space-y-4 ${p.color} shadow-xs`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900">{p.name}</span>
              <Cloud className="w-4 h-4 text-slate-500" />
            </div>
            <div className="space-y-1">
              <span className="text-2xl font-black text-slate-900">{p.monthly}</span>
              <span className="text-xs text-slate-500 block">Annualized: {p.annual}</span>
            </div>
            <div className="pt-3 border-t border-slate-200 text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Compute (Containers)</span>
                <span className="font-bold">~$35/mo</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Managed PostgreSQL</span>
                <span className="font-bold">~$45/mo</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Redis In-Memory Cache</span>
                <span className="font-bold">~$15/mo</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Storage & Edge CDN</span>
                <span className="font-bold">~$15/mo</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
