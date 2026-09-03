'use client';

import React, { useState } from 'react';
import { AgentLogEntry } from '@/features/workflows/types';
import {
  Terminal,
  Search,
  Copy,
  Check,
  Filter,
  AlertTriangle,
  Info,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';

interface AgentLogsPanelProps {
  logs: AgentLogEntry[];
}

export const AgentLogsPanel: React.FC<AgentLogsPanelProps> = ({ logs }) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredLogs = logs.filter((log) => {
    const matchesLevel = filterLevel === 'ALL' || log.level === filterLevel;
    const matchesSearch =
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.agent_id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const handleCopyLogs = () => {
    const text = filteredLogs
      .map((l) => `[${l.timestamp}] [${l.level}] [${l.agent_id}]: ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Agent runtime logs copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
          <Terminal className="w-4 h-4 text-indigo-600" />
          <span>Agent Runtime Observability Console</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Level Filter */}
          <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs font-bold">
            {['ALL', 'INFO', 'WARNING', 'ERROR'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilterLevel(lvl)}
                className={`px-2.5 py-1 rounded-lg transition-all text-[11px] ${
                  filterLevel === lvl ? 'bg-white text-indigo-600 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 w-36 sm:w-48"
            />
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopyLogs}
            className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
            title="Copy Logs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Terminal View */}
      <div className="rounded-xl bg-slate-950 text-slate-100 p-4 font-mono text-xs max-h-96 overflow-y-auto space-y-2 border border-slate-800">
        {filteredLogs.map((log) => {
          const isError = log.level === 'ERROR';
          const isWarn = log.level === 'WARNING';

          return (
            <div key={log.id} className="flex items-start gap-2 leading-relaxed hover:bg-slate-900/60 p-1 rounded">
              <span className="text-slate-500 text-[10px] shrink-0">{log.timestamp}</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded shrink-0 ${
                  isError
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : isWarn
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}
              >
                {log.level}
              </span>
              <span className="text-slate-400 text-[11px] shrink-0 font-semibold">
                [{log.agent_id}]:
              </span>
              <span className="text-slate-200 text-xs">{log.message}</span>
            </div>
          );
        })}

        {filteredLogs.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-xs">
            No runtime logs match the active filter criteria.
          </div>
        )}
      </div>
    </div>
  );
};
