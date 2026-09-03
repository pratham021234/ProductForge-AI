'use client';

import React from 'react';
import { WorkflowRunHistoryItem } from '@/features/workflows/types';
import { History, CheckCircle2, Clock, Play, ArrowRight } from 'lucide-react';

interface WorkflowHistoryTableProps {
  history: WorkflowRunHistoryItem[];
}

export const WorkflowHistoryTable: React.FC<WorkflowHistoryTableProps> = ({ history }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <History className="w-4 h-4 text-indigo-600" />
          <span>Workflow Execution History</span>
        </div>
        <span className="text-[11px] text-slate-400 font-medium">{history.length} Past Runs</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="py-3.5 px-5">Run ID</th>
              <th className="py-3.5 px-5">Started At</th>
              <th className="py-3.5 px-5">Duration</th>
              <th className="py-3.5 px-5">Agents Completed</th>
              <th className="py-3.5 px-5">Trigger Type</th>
              <th className="py-3.5 px-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {history.map((run) => (
              <tr key={run.run_id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-5 font-mono font-bold text-indigo-600">{run.run_id}</td>
                <td className="py-3.5 px-5 font-medium">{run.started_at}</td>
                <td className="py-3.5 px-5 font-mono">{run.duration}</td>
                <td className="py-3.5 px-5 font-semibold text-slate-900">{run.completed_agents}</td>
                <td className="py-3.5 px-5 text-slate-500">{run.trigger}</td>
                <td className="py-3.5 px-5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
