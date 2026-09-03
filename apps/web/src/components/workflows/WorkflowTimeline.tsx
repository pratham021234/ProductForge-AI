'use client';

import React from 'react';
import { TimelineEvent } from '@/features/workflows/types';
import {
  Clock,
  CheckCircle2,
  PlayCircle,
  AlertCircle,
  Activity,
  History,
} from 'lucide-react';

interface WorkflowTimelineProps {
  timeline: TimelineEvent[];
}

export const WorkflowTimeline: React.FC<WorkflowTimelineProps> = ({ timeline }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <History className="w-4 h-4 text-indigo-600" />
          <span>Multi-Agent Execution Timeline</span>
        </div>
        <span className="text-[11px] text-slate-400 font-medium">
          {timeline.length} Sequenced Milestones
        </span>
      </div>

      <div className="space-y-3">
        {timeline.map((item, idx) => (
          <div
            key={item.id || idx}
            className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-200 transition-all flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900">{item.event}</h4>
                <span className="text-[11px] text-slate-500 font-semibold">{item.agent_name}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono text-slate-400 font-medium">{item.timestamp}</span>
              <span className="font-mono font-bold text-slate-700 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-2xs">
                {item.duration}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
