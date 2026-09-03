'use client';

import React from 'react';
import Link from 'next/link';
import {
  GitGraph,
  Sparkles,
  Zap,
  Activity,
  Layers,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';

export default function GlobalWorkflowsPage() {
  const activeWorkflows = [
    {
      id: 'wf-1',
      project_id: 'default-project-id',
      project_name: 'Enterprise AI Workflow Platform',
      status: 'Completed',
      progress: 100,
      agents_completed: '9/9',
      duration: '35.0s',
      last_run: 'Today at 09:14 AM',
    },
    {
      id: 'wf-2',
      project_id: 'default-project-id',
      project_name: 'B2B Procurement Intelligence',
      status: 'Completed',
      progress: 100,
      agents_completed: '9/9',
      duration: '32.4s',
      last_run: 'Yesterday at 03:40 PM',
    },
    {
      id: 'wf-3',
      project_id: 'default-project-id',
      project_name: 'FinTech Payment Orchestrator',
      status: 'Completed',
      progress: 100,
      agents_completed: '9/9',
      duration: '38.1s',
      last_run: 'Aug 22 at 10:15 AM',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                AI Agent Workflows & Orchestration
              </h1>
              <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-indigo-200">
                LangSmith Grade
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Global overview of autonomous multi-agent executions, pipeline health, and DAG traces.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeWorkflows.map((wf) => (
            <div
              key={wf.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">
                    LangGraph v2.0
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {wf.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {wf.project_name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Executed full 9-agent sequence from Idea Validation through Executive Memo generation.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Agents</span>
                    <span className="font-bold text-slate-900">{wf.agents_completed}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Duration</span>
                    <span className="font-bold font-mono text-slate-900">{wf.duration}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{wf.last_run}</span>
                <Link
                  href={`/dashboard/projects/${wf.project_id}/workflow`}
                  className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Open Trace Graph <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
