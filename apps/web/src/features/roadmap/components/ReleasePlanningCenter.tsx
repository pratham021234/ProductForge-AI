'use client';

import React, { useState } from 'react';
import { RoadmapData, RoadmapRelease } from '../types';
import {
  ShieldCheck,
  Plus,
  Send,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  Edit2,
} from 'lucide-react';
import { toast } from 'sonner';

interface ReleasePlanningCenterProps {
  roadmap: RoadmapData;
  onUpdateRoadmap?: (updated: Partial<RoadmapData>) => Promise<void>;
}

export const ReleasePlanningCenter: React.FC<ReleasePlanningCenterProps> = ({
  roadmap,
  onUpdateRoadmap,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRelease, setEditingRelease] = useState<RoadmapRelease | null>(null);

  const [version, setVersion] = useState('');
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [targetDate, setTargetDate] = useState('2026-09-30');
  const [readinessScore, setReadinessScore] = useState(85);

  const openCreateModal = () => {
    setEditingRelease(null);
    setVersion(`Release 1.${roadmap.releases.length}`);
    setName('Feature Enhancement Suite');
    setGoal('Deliver customer requested workflows');
    setTargetDate('2026-09-30');
    setReadinessScore(80);
    setIsModalOpen(true);
  };

  const handlePublish = (r: RoadmapRelease) => {
    toast.success(`Published "${r.version}" to Production changelog!`);
  };

  const handleSaveRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!version.trim() || !onUpdateRoadmap) return;

    let updatedReleases: RoadmapRelease[];
    if (editingRelease) {
      updatedReleases = roadmap.releases.map((r) =>
        r.id === editingRelease.id
          ? {
              ...r,
              version,
              name,
              goal,
              target_date: targetDate,
              readiness_score: readinessScore,
            }
          : r
      );
      toast.success(`Updated ${version}`);
    } else {
      const newRelease: RoadmapRelease = {
        id: `r_${Date.now()}`,
        version,
        name,
        goal,
        status: 'Planned',
        readiness_score: readinessScore,
        target_date: targetDate,
        features: ['Idea Validation Engine & Viability Scoring', 'Competitor Intelligence & Market Gap Radar'],
      };
      updatedReleases = [...roadmap.releases, newRelease];
      toast.success(`Created ${version}`);
    }

    await onUpdateRoadmap({ releases: updatedReleases });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Release Management & Readiness Center</h3>
          <p className="text-xs text-slate-500">
            Package strategic features into versioned milestones and track go-live readiness scores.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Release
        </button>
      </div>

      {/* Release Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {roadmap.releases.map((release) => {
          const isHighReadiness = release.readiness_score >= 80;

          return (
            <div
              key={release.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Version & Status */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-black text-xs">
                    {release.version}
                  </span>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${
                      release.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {release.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-slate-900">{release.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{release.goal}</p>
                </div>

                {/* Readiness Score Ring & Progress */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600">Release Readiness:</span>
                    <span
                      className={`font-black ${
                        isHighReadiness ? 'text-emerald-600' : 'text-indigo-600'
                      }`}
                    >
                      {release.readiness_score}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHighReadiness ? 'bg-emerald-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${release.readiness_score}%` }}
                    />
                  </div>
                </div>

                {/* Included Features List */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Scope Package ({release.features.length} features):
                  </span>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {release.features.map((f, idx) => (
                      <li key={idx} className="flex items-center gap-1.5 line-clamp-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span className="line-clamp-1">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Target: {release.target_date}</span>
                <button
                  onClick={() => handlePublish(release)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-2xs"
                >
                  <Send className="w-3 h-3" />
                  Publish
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
              Create Release Package
            </h3>

            <form onSubmit={handleSaveRelease} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Version</label>
                  <input
                    type="text"
                    required
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Date</label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Release Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Primary Strategic Goal</label>
                <textarea
                  rows={2}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Readiness Score</span>
                  <span>{readinessScore}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={readinessScore}
                  onChange={(e) => setReadinessScore(parseInt(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-500 shadow-xs"
                >
                  Save Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
