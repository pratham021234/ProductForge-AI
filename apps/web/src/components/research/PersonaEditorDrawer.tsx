'use client';

import React, { useState, useEffect } from 'react';
import { Persona, PersonaUpdate } from '@/hooks/useCustomerResearch';
import {
  X,
  Save,
  Sparkles,
  Plus,
  Trash2,
  Check,
  User,
  Briefcase,
  Target,
  AlertCircle,
  Zap,
  Tag,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

interface PersonaEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  persona?: Persona | null;
  onSave: (personaId: string, payload: PersonaUpdate) => Promise<void>;
  isSaving?: boolean;
}

export const PersonaEditorDrawer: React.FC<PersonaEditorDrawerProps> = ({
  isOpen,
  onClose,
  persona,
  onSave,
  isSaving = false,
}) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'demographics' | 'goals_pains' | 'behaviour'>('basic');
  const [isDirty, setIsDirty] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [personaType, setPersonaType] = useState<string>('primary');
  const [summary, setSummary] = useState('');
  const [ageRange, setAgeRange] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [painPoints, setPainPoints] = useState<string[]>([]);
  const [motivations, setMotivations] = useState<string[]>([]);
  const [preferredTools, setPreferredTools] = useState<string[]>([]);

  // Temp Input Holders for Arrays
  const [newGoal, setNewGoal] = useState('');
  const [newPain, setNewPain] = useState('');
  const [newMotivation, setNewMotivation] = useState('');
  const [newTool, setNewTool] = useState('');

  useEffect(() => {
    if (persona) {
      setName(persona.name || '');
      setRole(persona.role || '');
      setPersonaType(persona.persona_type || 'primary');
      setSummary(persona.summary || persona.description || '');
      setAgeRange(persona.age_range || '');
      setIndustry(persona.industry || 'B2B SaaS');
      setCompanySize(persona.company_size || '50-250');
      setGoals(persona.goals || []);
      setPainPoints(persona.pain_points || []);
      setMotivations(persona.motivations || []);
      setPreferredTools(persona.preferred_tools || []);
      setIsDirty(false);
    } else {
      setName('');
      setRole('');
      setPersonaType('primary');
      setSummary('');
      setAgeRange('');
      setIndustry('B2B SaaS');
      setCompanySize('50-250');
      setGoals([]);
      setPainPoints([]);
      setMotivations([]);
      setPreferredTools([]);
      setIsDirty(false);
    }
  }, [persona, isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isDirty && !confirm('You have unsaved changes. Are you sure you want to exit?')) {
      return;
    }
    onClose();
  };

  const handleAddItem = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    inputSetter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    if (!value.trim()) return;
    setter((prev) => [...prev, value.trim()]);
    inputSetter('');
    setIsDirty(true);
  };

  const handleRemoveItem = (
    index: number,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) => prev.filter((_, i) => i !== index));
    setIsDirty(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!persona) return;

    const payload: PersonaUpdate = {
      name,
      role,
      persona_type: personaType,
      summary,
      age_range: ageRange,
      industry,
      company_size: companySize,
      goals,
      pain_points: painPoints,
      motivations,
      preferred_tools: preferredTools,
    };

    try {
      await onSave(persona.id, payload);
      setIsDirty(false);
      toast.success('Persona saved successfully!');
      onClose();
    } catch (err: any) {
      toast.error('Failed to save persona.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Slide-out Drawer Panel */}
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-xl bg-white shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {persona ? `Edit Persona: ${persona.name || 'Profile'}` : 'Create Persona'}
                </h3>
                <p className="text-xs text-slate-500">Refine behavioral traits, goals, and workflow friction</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-100 px-6 bg-slate-50/30 text-xs font-bold text-slate-500">
            <button
              onClick={() => setActiveTab('basic')}
              className={`py-3 px-3 border-b-2 transition-all ${
                activeTab === 'basic' ? 'border-indigo-600 text-indigo-600' : 'border-transparent hover:text-slate-900'
              }`}
            >
              1. Basic Info
            </button>
            <button
              onClick={() => setActiveTab('demographics')}
              className={`py-3 px-3 border-b-2 transition-all ${
                activeTab === 'demographics' ? 'border-indigo-600 text-indigo-600' : 'border-transparent hover:text-slate-900'
              }`}
            >
              2. Demographics
            </button>
            <button
              onClick={() => setActiveTab('goals_pains')}
              className={`py-3 px-3 border-b-2 transition-all ${
                activeTab === 'goals_pains' ? 'border-indigo-600 text-indigo-600' : 'border-transparent hover:text-slate-900'
              }`}
            >
              3. Goals & Pain Points
            </button>
            <button
              onClick={() => setActiveTab('behaviour')}
              className={`py-3 px-3 border-b-2 transition-all ${
                activeTab === 'behaviour' ? 'border-indigo-600 text-indigo-600' : 'border-transparent hover:text-slate-900'
              }`}
            >
              4. Motivations & Tools
            </button>
          </div>

          {/* Form Content Body */}
          <form id="persona-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* TAB 1: BASIC INFO */}
            {activeTab === 'basic' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Persona Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="e.g. Sarah Chen"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Role / Job Title
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => {
                      setRole(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="e.g. Principal Product Manager"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Persona Classification
                  </label>
                  <select
                    value={personaType}
                    onChange={(e) => {
                      setPersonaType(e.target.value);
                      setIsDirty(true);
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="primary">Primary (Target ICP User)</option>
                    <option value="secondary">Secondary (Influencer / Operator)</option>
                    <option value="decision_maker">Decision Maker (Buyer / VP / Director)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Executive Summary & Context
                  </label>
                  <textarea
                    rows={4}
                    value={summary}
                    onChange={(e) => {
                      setSummary(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="Brief synthesis of their daily routine, responsibilities, and key drivers..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: DEMOGRAPHICS */}
            {activeTab === 'demographics' && (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Age Range
                  </label>
                  <input
                    type="text"
                    value={ageRange}
                    onChange={(e) => {
                      setAgeRange(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="e.g. 30-42"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Target Industry
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => {
                      setIndustry(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="e.g. B2B SaaS, HealthTech, FinTech"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Company Size
                  </label>
                  <input
                    type="text"
                    value={companySize}
                    onChange={(e) => {
                      setCompanySize(e.target.value);
                      setIsDirty(true);
                    }}
                    placeholder="e.g. 50-250 Employees"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: GOALS & PAIN POINTS */}
            {activeTab === 'goals_pains' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Goals */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    Core Goals & Objectives
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newGoal}
                      onChange={(e) => setNewGoal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(newGoal, setGoals, setNewGoal);
                        }
                      }}
                      placeholder="Add a goal and press Enter..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem(newGoal, setGoals, setNewGoal)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <ul className="space-y-1.5 pt-1">
                    {goals.map((g, idx) => (
                      <li key={idx} className="flex items-center justify-between bg-emerald-50/60 p-2 rounded-xl text-xs text-slate-800 border border-emerald-100">
                        <span>{g}</span>
                        <button type="button" onClick={() => handleRemoveItem(idx, setGoals)} className="text-slate-400 hover:text-rose-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pain Points */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-rose-800 uppercase tracking-wider">
                    Critical Pain Points & Blockers
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPain}
                      onChange={(e) => setNewPain(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(newPain, setPainPoints, setNewPain);
                        }
                      }}
                      placeholder="Add a pain point and press Enter..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-rose-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem(newPain, setPainPoints, setNewPain)}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-500"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <ul className="space-y-1.5 pt-1">
                    {painPoints.map((p, idx) => (
                      <li key={idx} className="flex items-center justify-between bg-rose-50/60 p-2 rounded-xl text-xs text-slate-800 border border-rose-100">
                        <span>{p}</span>
                        <button type="button" onClick={() => handleRemoveItem(idx, setPainPoints)} className="text-slate-400 hover:text-rose-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 4: MOTIVATIONS & TOOLS */}
            {activeTab === 'behaviour' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Motivations */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-indigo-800 uppercase tracking-wider">
                    Key Motivations
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMotivation}
                      onChange={(e) => setNewMotivation(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(newMotivation, setMotivations, setNewMotivation);
                        }
                      }}
                      placeholder="e.g. Velocity, Promotion, Accuracy..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem(newMotivation, setMotivations, setNewMotivation)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <ul className="space-y-1.5 pt-1">
                    {motivations.map((m, idx) => (
                      <li key={idx} className="flex items-center justify-between bg-indigo-50/60 p-2 rounded-xl text-xs text-slate-800 border border-indigo-100">
                        <span>{m}</span>
                        <button type="button" onClick={() => handleRemoveItem(idx, setMotivations)} className="text-slate-400 hover:text-rose-600">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Preferred Tools */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Preferred Toolstack & Ecosystem
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTool}
                      onChange={(e) => setNewTool(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(newTool, setPreferredTools, setNewTool);
                        }
                      }}
                      placeholder="e.g. Linear, Figma, Notion..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem(newTool, setPreferredTools, setNewTool)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {preferredTools.map((t, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
                        {t}
                        <button type="button" onClick={() => handleRemoveItem(idx, setPreferredTools)} className="text-slate-400 hover:text-rose-600">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </form>

          {/* Drawer Footer Actions */}
          <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="persona-form"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-sm transition-all disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving Changes...' : 'Save Persona'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
