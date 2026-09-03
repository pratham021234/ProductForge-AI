'use client';

import React, { useState } from 'react';
import {
  RegenerateValidationRequest,
  ValidationVersionItem,
} from '@/hooks/useIdeaValidation';
import {
  Sparkles,
  Zap,
  Layers,
  Cpu,
  Clock,
  CheckCircle2,
  X,
  AlertTriangle,
} from 'lucide-react';

interface ValidationRegenerationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RegenerateValidationRequest) => void;
  isSubmitting?: boolean;
  initialValues?: {
    idea_title?: string;
    industry?: string;
    country?: string;
    customer_segment?: string;
    problem_description?: string;
    target_users?: string;
  };
}

export const ValidationRegenerationDialog: React.FC<ValidationRegenerationDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  initialValues,
}) => {
  const [mode, setMode] = useState<'quick' | 'standard' | 'deep'>('standard');
  const [ideaTitle, setIdeaTitle] = useState(initialValues?.idea_title || '');
  const [industry, setIndustry] = useState(initialValues?.industry || 'SaaS');
  const [targetUsers, setTargetUsers] = useState(initialValues?.target_users || '');
  const [problemDescription, setProblemDescription] = useState(initialValues?.problem_description || '');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const modeOptions = [
    {
      id: 'quick',
      name: 'Quick Validation',
      time: '~10s',
      credits: '1 Credit',
      icon: Zap,
      description: 'Rapid heuristic scoring & preliminary risk evaluation.',
      color: 'border-cyan-200 bg-cyan-50/50 text-cyan-900',
      activeColor: 'border-cyan-500 bg-cyan-50 ring-2 ring-cyan-400',
    },
    {
      id: 'standard',
      name: 'Standard Multi-Agent',
      time: '~25s',
      credits: '2 Credits',
      icon: Layers,
      description: 'Balanced market signal scan, pain analysis, and 6-score calibration.',
      color: 'border-indigo-200 bg-indigo-50/50 text-indigo-900',
      activeColor: 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-400',
    },
    {
      id: 'deep',
      name: 'Deep Research Validation',
      time: '~60s',
      credits: '4 Credits',
      icon: Cpu,
      description: 'Exhaustive competitor benchmark scan, pricing parity, and audit snapshots.',
      color: 'border-purple-200 bg-purple-50/50 text-purple-900',
      activeColor: 'border-purple-500 bg-purple-50 ring-2 ring-purple-400',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      mode,
      idea_title: ideaTitle,
      industry,
      target_users: targetUsers,
      problem_description: problemDescription,
      notes,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Regenerate Validation Assessment</h3>
              <p className="text-xs text-slate-500">Fine-tune startup parameters or execute advanced multi-agent research</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Mode Selection Cards */}
          <div>
            <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
              Select Validation Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {modeOptions.map((opt) => {
                const isSelected = mode === opt.id;
                const Icon = opt.icon;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setMode(opt.id as any)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-all ${
                      isSelected ? opt.activeColor : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-4 h-4 text-indigo-600" />
                      <span className="text-[10px] font-bold text-slate-500">{opt.time}</span>
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-slate-900">{opt.name}</h4>
                    <p className="mt-1 text-[11px] text-slate-500 leading-tight">{opt.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Parameter Inputs */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Startup Idea Title</label>
              <input
                type="text"
                value={ideaTitle}
                onChange={(e) => setIdeaTitle(e.target.value)}
                placeholder="e.g. AI Co-pilot for Product Managers"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="SaaS">SaaS</option>
                  <option value="AI">AI & Machine Learning</option>
                  <option value="Fintech">Fintech</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Ecommerce">Ecommerce</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Productivity">Productivity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                <input
                  type="text"
                  value={targetUsers}
                  onChange={(e) => setTargetUsers(e.target.value)}
                  placeholder="e.g. Senior PMs in Mid-market SaaS"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Core Problem Description</label>
              <textarea
                rows={2}
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Describe the primary friction point and urgency..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contextual Notes / Specific Agent Focus (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Focus on B2B compliance hurdles and organic search growth"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Creates an immutable new Version snapshot</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-500 shadow-sm transition-all disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isSubmitting ? 'Launching Agents...' : 'Start Regeneration'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
