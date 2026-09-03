'use client';

import React, { useState } from 'react';
import { VisFeature } from '../types';
import {
  Sparkles,
  LayoutList,
  Sliders,
  CheckCircle2,
  Save,
  Search,
  ArrowRight,
  TrendingUp,
  Flame,
} from 'lucide-react';
import { toast } from 'sonner';

interface IceScoringViewProps {
  features: VisFeature[];
  onUpdateFeatureScore?: (
    featureId: string,
    scores: {
      ice_impact: number;
      ice_confidence: number;
      ice_ease: number;
    }
  ) => Promise<void>;
  onFeatureClick?: (f: VisFeature) => void;
}

export const IceScoringView: React.FC<IceScoringViewProps> = ({
  features,
  onUpdateFeatureScore,
  onFeatureClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingScores, setEditingScores] = useState<
    Record<string, { impact: number; confidence: number; ease: number }>
  >({});
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});

  const getScoreValue = (f: VisFeature, key: 'impact' | 'confidence' | 'ease') => {
    if (editingScores[f.id] && editingScores[f.id][key] !== undefined) {
      return editingScores[f.id][key];
    }
    switch (key) {
      case 'impact':
        return f.ice_impact || 8;
      case 'confidence':
        return f.ice_confidence || 8;
      case 'ease':
        return f.ice_ease || 7;
    }
  };

  const handleScoreChange = (
    featureId: string,
    key: 'impact' | 'confidence' | 'ease',
    value: number
  ) => {
    const f = features.find((item) => item.id === featureId);
    if (!f) return;

    const currentImpact = getScoreValue(f, 'impact');
    const currentConfidence = getScoreValue(f, 'confidence');
    const currentEase = getScoreValue(f, 'ease');

    setEditingScores((prev) => ({
      ...prev,
      [featureId]: {
        impact: key === 'impact' ? value : currentImpact,
        confidence: key === 'confidence' ? value : currentConfidence,
        ease: key === 'ease' ? value : currentEase,
      },
    }));
  };

  const calculateLiveIce = (f: VisFeature) => {
    const i = getScoreValue(f, 'impact');
    const c = getScoreValue(f, 'confidence');
    const e = getScoreValue(f, 'ease');
    return i * c * e;
  };

  const sortedFeatures = [...features]
    .filter(
      (f) =>
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => calculateLiveIce(b) - calculateLiveIce(a));

  const handleSaveScore = async (f: VisFeature) => {
    if (!onUpdateFeatureScore) return;
    const i = getScoreValue(f, 'impact');
    const c = getScoreValue(f, 'confidence');
    const e = getScoreValue(f, 'ease');

    setSavingIds((prev) => ({ ...prev, [f.id]: true }));
    try {
      await onUpdateFeatureScore(f.id, {
        ice_impact: i,
        ice_confidence: c,
        ice_ease: e,
      });
      toast.success(`Updated ICE score for "${f.name}"!`);
    } catch {
      toast.error('Failed to save ICE score.');
    } finally {
      setSavingIds((prev) => ({ ...prev, [f.id]: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Formula Header Banner */}
      <div className="rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-50/80 via-white to-blue-50/80 p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-cyan-600" />
            <span>ICE Rapid Prioritization Engine</span>
          </div>
          <h3 className="text-lg font-black text-slate-900 tracking-tight">
            Score = Impact × Confidence × Ease (Scale: 1 – 1,000)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
            Streamlined framework ideal for fast-moving early stage MVPs. Adjust Impact, Confidence, and Ease to compare against RICE rankings.
          </p>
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
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <span className="text-xs font-bold text-slate-500">{sortedFeatures.length} Features Ranked</span>
      </div>

      {/* Interactive Table with RICE Comparison */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200 tracking-wider">
              <tr>
                <th className="px-5 py-3.5 min-w-[220px]">Feature Name</th>
                <th className="px-4 py-3.5 min-w-[120px]">
                  Impact <span className="text-[10px] text-slate-400 font-normal">(1-10)</span>
                </th>
                <th className="px-4 py-3.5 min-w-[120px]">
                  Confidence <span className="text-[10px] text-slate-400 font-normal">(1-10)</span>
                </th>
                <th className="px-4 py-3.5 min-w-[120px]">
                  Ease <span className="text-[10px] text-slate-400 font-normal">(1-10)</span>
                </th>
                <th className="px-4 py-3.5 text-center min-w-[120px]">ICE Score</th>
                <th className="px-4 py-3.5 text-center min-w-[120px]">RICE Comparison</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {sortedFeatures.map((f) => {
                const liveIce = calculateLiveIce(f);
                const isSaving = savingIds[f.id];

                return (
                  <tr key={f.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Name & MoSCoW */}
                    <td className="px-5 py-3.5">
                      <div
                        className="font-bold text-slate-900 cursor-pointer hover:text-cyan-600"
                        onClick={() => onFeatureClick && onFeatureClick(f)}
                      >
                        {f.name}
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">{f.moscow_category}</span>
                    </td>

                    {/* Impact Input */}
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={getScoreValue(f, 'impact')}
                        onChange={(e) => handleScoreChange(f.id, 'impact', parseInt(e.target.value) || 1)}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cyan-500"
                      />
                    </td>

                    {/* Confidence Input */}
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={getScoreValue(f, 'confidence')}
                        onChange={(e) => handleScoreChange(f.id, 'confidence', parseInt(e.target.value) || 1)}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cyan-500"
                      />
                    </td>

                    {/* Ease Input */}
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={getScoreValue(f, 'ease')}
                        onChange={(e) => handleScoreChange(f.id, 'ease', parseInt(e.target.value) || 1)}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-cyan-500"
                      />
                    </td>

                    {/* ICE Score Output */}
                    <td className="px-4 py-3.5 text-center">
                      <span className="text-base font-black text-cyan-600 bg-cyan-50 px-2.5 py-1 rounded-xl">
                        {liveIce.toFixed(0)}
                      </span>
                    </td>

                    {/* RICE Comparison */}
                    <td className="px-4 py-3.5 text-center">
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">
                        RICE: {f.rice_score.toFixed(1)}
                      </span>
                    </td>

                    {/* Save Button */}
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => handleSaveScore(f)}
                        disabled={isSaving}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-cyan-600 hover:bg-slate-100 transition-colors"
                        title="Save ICE Score"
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
    </div>
  );
};
