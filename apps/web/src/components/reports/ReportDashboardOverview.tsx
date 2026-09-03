'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ReportItem } from '@/features/reports/types';
import {
  FileText,
  Search,
  Filter,
  Share2,
  Download,
  Calendar,
  Layers,
  ArrowRight,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import ReportStatusBadge from './ReportStatusBadge';

interface ReportDashboardOverviewProps {
  projectId: string;
  reports: ReportItem[];
  onCreateReport: () => void;
}

export const ReportDashboardOverview: React.FC<ReportDashboardOverviewProps> = ({
  projectId,
  reports,
  onCreateReport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredReports = reports.filter((r) => {
    const matchesStatus = statusFilter === 'ALL' || r.status.toUpperCase() === statusFilter;
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalReports = reports.length;
  const completedReports = reports.filter((r) => r.status === 'completed').length;
  const sharedReports = reports.filter((r) => r.is_favorite || r.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Reports</span>
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{totalReports}</div>
          <p className="text-[10px] text-slate-400">All generated intelligence briefs</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Generated This Month</span>
            <Calendar className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{completedReports}</div>
          <p className="text-[10px] text-slate-400">Published & completed</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Shared Links</span>
            <Share2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{sharedReports}</div>
          <p className="text-[10px] text-slate-400">Active public & team links</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Export History</span>
            <Download className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">14</div>
          <p className="text-[10px] text-slate-400">PDF, Markdown & JSON downloads</p>
        </div>
      </div>

      {/* Filter & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
            {['ALL', 'COMPLETED', 'DRAFT', 'AGGREGATING'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  statusFilter === s ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-600'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 w-44"
            />
          </div>
        </div>

        <button
          onClick={onCreateReport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create New Report
        </button>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReports.map((report) => (
          <div
            key={report.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">
                  v{report.current_version}.0
                </span>
                <ReportStatusBadge status={report.status} />
              </div>

              <div>
                <h4 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                  {report.name}
                </h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {report.title || report.description || 'Comprehensive aggregated intelligence memo.'}
                </p>
              </div>

              {report.tags && report.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {report.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">
                {new Date(report.created_at).toLocaleDateString()}
              </span>
              <Link
                href={`/dashboard/projects/${projectId}/reports/${report.id}`}
                className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
              >
                Open Workspace <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}

        {filteredReports.length === 0 && (
          <div className="col-span-full p-12 text-center rounded-2xl border border-dashed border-slate-200 bg-white space-y-3">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-900">No Reports Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Synthesize a fresh intelligence memo aggregating all validation, competitors, and architecture modules.
            </p>
            <button
              onClick={onCreateReport}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-500 shadow-xs"
            >
              + Create Report Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
