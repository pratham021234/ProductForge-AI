'use client';

import React, { useState } from 'react';
import { RoadmapData, RoadmapMilestone } from '../types';
import {
  Flag,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Calendar,
  GitBranch,
  Edit2,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

interface MilestoneTrackingSystemProps {
  roadmap: RoadmapData;
  onUpdateRoadmap?: (updated: Partial<RoadmapData>) => Promise<void>;
}

export const MilestoneTrackingSystem: React.FC<MilestoneTrackingSystemProps> = ({
  roadmap,
  onUpdateRoadmap,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<RoadmapMilestone | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'Planned' | 'In Progress' | 'Completed' | 'Delayed'>('Planned');
  const [progress, setProgress] = useState(0);

  const openCreateModal = () => {
    setEditingMilestone(null);
    setTitle('');
    setDueDate('2026-09-30');
    setDescription('');
    setStatus('Planned');
    setProgress(0);
    setIsModalOpen(true);
  };

  const openEditModal = (m: RoadmapMilestone) => {
    setEditingMilestone(m);
    setTitle(m.title);
    setDueDate(m.due_date);
    setDescription(m.description || '');
    setStatus(m.status);
    setProgress(m.progress);
    setIsModalOpen(true);
  };

  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !onUpdateRoadmap) return;

    let updatedMilestones: RoadmapMilestone[];
    if (editingMilestone) {
      updatedMilestones = roadmap.milestones.map((m) =>
        m.id === editingMilestone.id
          ? {
              ...m,
              title,
              due_date: dueDate,
              description,
              status,
              progress,
            }
          : m
      );
      toast.success(`Updated milestone: "${title}"`);
    } else {
      const newMilestone: RoadmapMilestone = {
        id: `m_${Date.now()}`,
        title,
        due_date: dueDate,
        description,
        status,
        progress,
        dependencies: [],
      };
      updatedMilestones = [...roadmap.milestones, newMilestone];
      toast.success(`Created milestone: "${title}"`);
    }

    await onUpdateRoadmap({ milestones: updatedMilestones });
    setIsModalOpen(false);
  };

  const handleDeleteMilestone = async (id: string) => {
    if (!onUpdateRoadmap) return;
    const filtered = roadmap.milestones.filter((m) => m.id !== id);
    await onUpdateRoadmap({ milestones: filtered });
    toast.success('Milestone archived.');
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Delayed':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Milestone Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Strategic Product Milestones</h3>
          <p className="text-xs text-slate-500">
            Track business deliverables, critical gating releases, and target launch dates.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Milestone
        </button>
      </div>

      {/* Milestone Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {roadmap.milestones.map((milestone, idx) => (
          <div
            key={milestone.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition-all space-y-4 relative group"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 font-black text-xs">
                  {idx + 1}
                </span>
                <span
                  className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadge(
                    milestone.status
                  )}`}
                >
                  {milestone.status}
                </span>
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEditModal(milestone)}
                  className="p-1 rounded text-slate-400 hover:text-slate-700"
                  title="Edit Milestone"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteMilestone(milestone.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-600"
                  title="Archive Milestone"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{milestone.title}</h4>
              {milestone.description && (
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {milestone.description}
                </p>
              )}
            </div>

            {/* Progress Bar (0% - 100%) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>Progress:</span>
                <span className="font-bold text-slate-900">{milestone.progress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    milestone.progress === 100
                      ? 'bg-emerald-500'
                      : milestone.progress > 50
                      ? 'bg-indigo-600'
                      : 'bg-blue-500'
                  }`}
                  style={{ width: `${milestone.progress}%` }}
                />
              </div>
            </div>

            {/* Due Date & Dependency Footer */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Due {milestone.due_date}</span>
              </div>

              {milestone.dependencies && milestone.dependencies.length > 0 && (
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  {milestone.dependencies.length} deps
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Milestone Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingMilestone ? 'Edit Milestone' : 'Create New Milestone'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMilestone} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Milestone Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Private Beta Launch"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Current Progress</span>
                  <span>{progress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(parseInt(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description & Success Criteria</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details on what constitutes completing this milestone..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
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
                  {editingMilestone ? 'Save Changes' : 'Create Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
