'use client';

import React, { useState } from 'react';
import { VisFeature } from '../types';
import {
  HelpCircle,
  TrendingUp,
  LayoutList,
  LayoutGrid,
  Search,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { toast } from 'sonner';

interface RiceScoringViewProps {
  features: VisFeature[];
  onUpdateFeatureScore?: (
    featureId: string,
    scores: {
      rice_reach: number;
      rice_impact: number;
      rice_confidence: number;
      rice_effort: number;
    }
  ) => Promise<void>;
  onFeatureClick?: (f: VisFeature) => void;
}

export const RiceScoringView: React.FC<RiceScoringViewProps> = ({
  features,
  onUpdateFeatureScore,
  onFeatureClick,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingScores, setEditingScores] = useState<
    Record<string, { reach: number; impact: number; confidence: number; effort: number }>
  >({});
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});

  const sortedFeatures = [...features]
    .filter(
      (f) =>
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      const scoreA = editingScores[a.id]
        ? (editingScores[a.id].reach * editingScores[a.id].impact * editingScores[a.id].confidence) /
          Math.max(0.5, editingScores[a.id].effort)
        : a.rice_score;
      const scoreB = editingScores[b.id]
        ? (editingScores[b.id].reach * editingScores[b.id].impact * editingScores[b.id].confidence) /
          Math.max(0.5, editingScores[b.id].effort)
        : b.rice_score;
      return scoreB - scoreA;
    });

  const getScoreValue = (f: VisFeature, key: 'reach' | 'impact' | 'confidence' | 'effort') => {
    if (editingScores[f.id] && editingScores[f.id][key] !== undefined) {
      return editingScores[f.id][key];
    }
    switch (key) {
      case 'reach':
        return f.rice_reach || 50;
      case 'impact':
        return f.rice_impact || 8;
      case 'confidence':
        return f.rice_confidence || 0.85;
      case 'effort':
        return f.rice_effort || 3;
    }
  };

  const handleScoreChange = (
    featureId: string,
    key: 'reach' | 'impact' | 'confidence' | 'effort',
    value: number
  ) => {
    const f = features.find((item) => item.id === featureId);
    if (!f) return;

    const currentReach = getScoreValue(f, 'reach');
    const currentImpact = getScoreValue(f, 'impact');
    const currentConfidence = getScoreValue(f, 'confidence');
    const currentEffort = getScoreValue(f, 'effort');

    setEditingScores((prev) => ({
      ...prev,
      [featureId]: {
        reach: key === 'reach' ? value : currentReach,
        impact: key === 'impact' ? value : currentImpact,
        confidence: key === 'confidence' ? value : currentConfidence,
        effort: key === 'effort' ? value : currentEffort,
      },
    }));
  };

  const calculateLiveScore = (f: VisFeature) => {
    const r = getScoreValue(f, 'reach');
    const i = getScoreValue(f, 'impact');
    const c = getScoreValue(f, 'confidence');
    const e = Math.max(0.5, getScoreValue(f, 'effort'));
    return (r * i * c) / e;
  };

  const handleSaveScore = async (f: VisFeature) => {
    if (!onUpdateFeatureScore) return;
    const r = getScoreValue(f, 'reach');
    const i = getScoreValue(f, 'impact');
    const c = getScoreValue(f, 'confidence');
    const e = getScoreValue(f, 'effort');

    setSavingIds((prev) => ({ ...prev, [f.id]: true }));
    try {
      await onUpdateFeatureScore(f.id, {
        rice_reach: r,
        rice_impact: i,
        rice_confidence: c,
        rice_effort: e,
      });
      toast.success(`Updated RICE score for "${f.name}"!`);
    } catch {
      toast.error('Failed to save score update.');
    } finally {
      setSavingIds((prev) => ({ ...prev, [f.id]: false }));
    }
  };

  const getPriorityTier = (score: number) => {
    if (score >= 150) return { label: 'High Priority', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    if (score >= 80) return { label: 'Medium Priority', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' };
    return { label: 'Low Priority', color: 'bg-slate-100 text-slate-700 border-slate-200' };
  };

  return (
    <div className="space-y-6">
      {/* Formula & Explanation Header Banner */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/80 via-white to-purple-50/80 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-indigo-900 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>RICE Prioritization Formula</span>
            </div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              Score = (Reach × Impact × Confidence) / Effort
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              Standardized quantitative prioritization framework. Adjust numeric parameters below to trigger real-time rank updates.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white p-1 border border-slate-200 shadow-2xs">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'table' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              Table View
            </button>
            <button
              onClick={() => setViewMode('card')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'card' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Card View
            </button>
          </div>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search candidate features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <span className="text-xs font-bold text-slate-500">{sortedFeatures.length} Features Ranked</span>
      </div>

      {/* MODE 1: INTERACTIVE TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200 tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 min-w-[220px]">Feature Name</th>
                  <th className="px-4 py-3.5 min-w-[120px]">
                    Reach <span className="text-[10px] text-slate-400 font-normal">(Users/mo)</span>
                  </th>
                  <th className="px-4 py-3.5 min-w-[120px]">
                    Impact <span className="text-[10px] text-slate-400 font-normal">(1-10)</span>
                  </th>
                  <th className="px-4 py-3.5 min-w-[130px]">
                    Confidence <span className="text-[10px] text-slate-400 font-normal">(%)</span>
                  </th>
                  <th className="px-4 py-3.5 min-w-[120px]">
                    Effort <span className="text-[10px] text-slate-400 font-normal">(1-10)</span>
                  </th>
                  <th className="px-4 py-3.5 text-center min-w-[120px]">RICE Score</th>
                  <th className="px-4 py-3.5 min-w-[120px]">Priority Tier</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {sortedFeatures.map((f, idx) => {
                  const liveScore = calculateLiveScore(f);
                  const tier = getPriorityTier(liveScore);
                  const isSaving = savingIds[f.id];

                  return (
                    <tr key={f.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Name & MoSCoW */}
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900 cursor-pointer hover:text-indigo-600" onClick={() => onFeatureClick && onFeatureClick(f)}>
                          {f.name}
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold">{f.moscow_category}</span>
                      </td>

                      {/* Reach Input */}
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          value={getScoreValue(f, 'reach')}
                          onChange={(e) => handleScoreChange(f.id, 'reach', parseFloat(e.target.value) || 1)}
                          className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>

                      {/* Impact Input */}
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="10"
                          value={getScoreValue(f, 'impact')}
                          onChange={(e) => handleScoreChange(f.id, 'impact', parseFloat(e.target.value) || 0.5)}
                          className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>

                      {/* Confidence Slider */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="0.2"
                            max="1.0"
                            step="0.05"
                            value={getScoreValue(f, 'confidence')}
                            onChange={(e) => handleScoreChange(f.id, 'confidence', parseFloat(e.target.value))}
                            className="w-20 accent-indigo-600"
                          />
                          <span className="text-xs font-bold text-slate-700">
                            {Math.round(getScoreValue(f, 'confidence') * 100)}%
                          </span>
                        </div>
                      </td>

                      {/* Effort Input */}
                      <td className="px-4 py-3.5">
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="10"
                          value={getScoreValue(f, 'effort')}
                          onChange={(e) => handleScoreChange(f.id, 'effort', parseFloat(e.target.value) || 1)}
                          className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                      </td>

                      {/* RICE Score */}
                      <td className="px-4 py-3.5 text-center">
                        <span className="text-base font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-xl">
                          {liveScore.toFixed(1)}
                        </span>
                      </td>

                      {/* Priority Tier */}
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${tier.color}`}>
                          {tier.label}
                        </span>
                      </td>

                      {/* Save Button */}
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => handleSaveScore(f)}
                          disabled={isSaving}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                          title="Save Score"
                        >
                          <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 2: INTERACTIVE CARD VIEW */}
      {viewMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-in fade-in duration-200">
          {sortedFeatures.map((f) => {
            const liveScore = calculateLiveScore(f);
            const tier = getPriorityTier(liveScore);

            return (
              <div key={f.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{f.name}</h4>
                    <span className="text-[10px] text-slate-400 font-semibold">{f.moscow_category}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${tier.color}`}>
                    {tier.label}
                  </span>
                </div>

                {/* Sliders in Card */}
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Reach:</span>
                    <input
                      type="number"
                      value={getScoreValue(f, 'reach')}
                      onChange={(e) => handleScoreChange(f.id, 'reach', parseFloat(e.target.value) || 1)}
                      className="w-20 rounded border border-slate-200 px-2 py-0.5 text-xs text-right font-semibold"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Impact:</span>
                    <input
                      type="number"
                      step="0.5"
                      value={getScoreValue(f, 'impact')}
                      onChange={(e) => handleScoreChange(f.id, 'impact', parseFloat(e.target.value) || 0.5)}
                      className="w-20 rounded border border-slate-200 px-2 py-0.5 text-xs text-right font-semibold"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Confidence:</span>
                    <span className="font-bold text-slate-700">{Math.round(getScoreValue(f, 'confidence') * 100)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">Effort:</span>
                    <input
                      type="number"
                      step="0.5"
                      value={getScoreValue(f, 'effort')}
                      onChange={(e) => handleScoreChange(f.id, 'effort', parseFloat(e.target.value) || 1)}
                      className="w-20 rounded border border-slate-200 px-2 py-0.5 text-xs text-right font-semibold"
                    />
                  </div>
                </div>

                {/* Live Score Output & Save */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">RICE Score</span>
                    <span className="text-xl font-black text-indigo-600">{liveScore.toFixed(1)}</span>
                  </div>
                  <button
                    onClick={() => handleSaveScore(f)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-2xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
