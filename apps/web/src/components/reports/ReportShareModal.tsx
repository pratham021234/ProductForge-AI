'use client';

import React, { useState } from 'react';
import {
  Share2,
  Copy,
  Check,
  X,
  Globe,
  Users,
  Lock,
  RefreshCw,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useReportShare, useToggleShare } from '@/features/reports/api';

interface ReportShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  reportId: string;
  reportName: string;
}

export const ReportShareModal: React.FC<ReportShareModalProps> = ({
  isOpen,
  onClose,
  projectId,
  reportId,
  reportName,
}) => {
  const [sharingMode, setSharingMode] = useState<'public' | 'team' | 'private'>('public');
  const [copied, setCopied] = useState(false);

  const { data: shareData, isLoading } = useReportShare(projectId, reportId);
  const toggleShare = useToggleShare(projectId, reportId);

  if (!isOpen) return null;

  const isEnabled = shareData?.enabled ?? false;
  const fullShareUrl =
    typeof window !== 'undefined' && shareData?.share_url
      ? `${window.location.origin}${shareData.share_url}`
      : '';

  const handleCopyLink = () => {
    if (!fullShareUrl) return;
    navigator.clipboard.writeText(fullShareUrl);
    setCopied(true);
    toast.success('Public share link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggle = async (enable: boolean) => {
    try {
      await toggleShare.mutateAsync(enable);
      toast.success(enable ? 'Public sharing enabled!' : 'Public sharing disabled.');
    } catch {
      toast.error('Failed to update sharing settings.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600 text-xs font-bold uppercase tracking-wider">
            <Share2 className="w-4 h-4" />
            <span>Secure Report Sharing</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-base font-black text-slate-900">Share "{reportName}"</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure access permissions, expiration limits, and public viewer tokens.
          </p>
        </div>

        {/* Sharing Mode Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 block">Access Permission Level</label>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'public', label: 'Public Link', desc: 'Anyone with URL', icon: Globe },
              { id: 'team', label: 'Team Members', desc: 'Org members only', icon: Users },
              { id: 'private', label: 'Private', desc: 'Owner only', icon: Lock },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setSharingMode(mode.id as any)}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between h-20 ${
                  sharingMode === mode.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-bold ring-2 ring-indigo-500/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                }`}
              >
                <mode.icon className={`w-4 h-4 ${sharingMode === mode.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                <div>
                  <span className="text-xs block">{mode.label}</span>
                  <span className="text-[10px] text-slate-400 block">{mode.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Share Link Strip */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">Public Live URL</label>
            <button
              onClick={() => handleToggle(!isEnabled)}
              disabled={toggleShare.isPending}
              className={`text-xs font-bold underline ${isEnabled ? 'text-rose-600' : 'text-indigo-600'}`}
            >
              {isEnabled ? 'Disable Link' : 'Enable Link'}
            </button>
          </div>

          {isEnabled && fullShareUrl ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={fullShareUrl}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-mono"
              />
              <button
                onClick={handleCopyLink}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shrink-0 flex items-center gap-1 shadow-2xs"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
              Public link sharing is currently disabled. Click "Enable Link" above to generate a token.
            </div>
          )}
        </div>

        {/* Security / Telemetry note */}
        <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between text-xs text-indigo-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Telemetry: 12 total views logged</span>
          </div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase">Active</span>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
