'use client';

import React from 'react';
import { TimelineEvent } from '@/features/reports/types';
import {
  History,
  FileText,
  RefreshCw,
  Download,
  Share2,
  RotateCcw,
  CheckCircle2,
  Clock,
} from 'lucide-react';

interface ReportActivityTimelineProps {
  events?: TimelineEvent[];
}

export const ReportActivityTimeline: React.FC<ReportActivityTimelineProps> = ({ events }) => {
  const defaultEvents: TimelineEvent[] = [
    {
      id: 'e1',
      event_type: 'created',
      title: 'Initial Report Draft Instantiated',
      user_name: 'Lead Product Manager',
      timestamp: 'Today at 09:15 AM',
      details: 'Aggregated raw findings from Idea Validation and Competitor Intelligence modules.',
    },
    {
      id: 'e2',
      event_type: 'regenerated',
      title: 'AI Multi-Agent Synthesis Completed',
      user_name: 'ProductForge Autonomous Agent',
      timestamp: 'Today at 09:18 AM',
      details: 'Generated Executive Summary, Strategic Risk Score (82/100), and Roadmap milestones.',
    },
    {
      id: 'e3',
      event_type: 'shared',
      title: 'Public Share Link Enabled',
      user_name: 'Founder / Workspace Owner',
      timestamp: 'Today at 09:30 AM',
      details: 'Created secure public read token with viewer telemetry enabled.',
    },
    {
      id: 'e4',
      event_type: 'exported',
      title: 'Executive PDF Memo Exported',
      user_name: 'Founder / Workspace Owner',
      timestamp: 'Today at 09:42 AM',
      details: 'Downloaded printable PDF board deck with financial and architecture diagrams.',
    },
  ];

  const activeEvents = events && events.length > 0 ? events : defaultEvents;

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'created':
        return FileText;
      case 'regenerated':
        return RefreshCw;
      case 'shared':
        return Share2;
      case 'exported':
        return Download;
      case 'restored':
        return RotateCcw;
      default:
        return History;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'created':
        return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'regenerated':
        return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'shared':
        return 'bg-indigo-50 text-indigo-600 border-indigo-200';
      case 'exported':
        return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Report Activity & Audit Trail</h3>
          <p className="text-xs text-slate-500">
            Chronological history of synthesis runs, stakeholder exports, and public share links.
          </p>
        </div>
      </div>

      {/* Timeline Stack */}
      <div className="space-y-4">
        {activeEvents.map((evt, idx) => {
          const Icon = getEventIcon(evt.event_type);
          const colorClasses = getEventColor(evt.event_type);

          return (
            <div
              key={evt.id || idx}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-start gap-4 hover:border-indigo-200 transition-colors"
            >
              <div className={`p-2.5 rounded-xl border ${colorClasses} shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>

              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">{evt.title}</h4>
                  <span className="text-xs text-slate-400 font-medium">{evt.timestamp}</span>
                </div>
                <span className="text-xs text-indigo-600 font-semibold block">{evt.user_name}</span>
                {evt.details && <p className="text-xs text-slate-500 leading-relaxed pt-0.5">{evt.details}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
