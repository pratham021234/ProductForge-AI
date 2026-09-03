'use client';

import React from 'react';
import Link from 'next/link';
import {
  Cpu,
  ArrowRight,
  Database,
  Code,
  Server,
  Share2,
  Layers,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export default function GlobalArchitecturesPage() {
  const architectures = [
    {
      id: 'default-project-id',
      project_name: 'ProductForge Enterprise Platform',
      score: 95,
      version: 'v1.0 (Production Blueprint)',
      stack: ['Next.js 14', 'FastAPI', 'PostgreSQL 16', 'Redis 7', 'Qdrant'],
      cloud: 'AWS ECS Fargate Multi-AZ',
      tables: 5,
      endpoints: 4,
    },
    {
      id: 'default-project-id',
      project_name: 'Real Estate CRM AI',
      score: 92,
      version: 'v1.0 (MVP Baseline)',
      stack: ['Next.js 14', 'FastAPI', 'PostgreSQL 16', 'Pinecone'],
      cloud: 'Vercel + AWS App Runner',
      tables: 6,
      endpoints: 8,
    },
    {
      id: 'default-project-id',
      project_name: 'FinTech Ledger Orchestrator',
      score: 96,
      version: 'v2.0 (Enterprise HA)',
      stack: ['React', 'Go / FastAPI', 'PostgreSQL Multi-AZ', 'Kafka'],
      cloud: 'AWS Aurora + ECS',
      tables: 12,
      endpoints: 16,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                Technical Architecture Center
              </h1>
              <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-indigo-200">
                AI Architect Agent
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Autonomous system topology synthesis, Mermaid ER diagrams, SQL DDL generation, and OpenAPI specifications.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {architectures.map((arch, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">
                    {arch.version}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Quality: {arch.score}/100
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {arch.project_name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 font-medium">{arch.cloud}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {arch.stack.map((s, sIdx) => (
                    <span
                      key={sIdx}
                      className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Tables</span>
                    <span className="font-bold text-slate-900">{arch.tables} Relational</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">APIs</span>
                    <span className="font-bold text-slate-900">{arch.endpoints} Routes</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Mermaid + SQL</span>
                <Link
                  href={`/dashboard/projects/${arch.id}/architecture`}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Open Blueprint <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
