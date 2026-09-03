'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  useCustomerResearch,
  useUpdatePersona,
  useDuplicatePersona,
  useDeletePersona,
  useAddPersona,
  useGeneratePersonas,
  Persona,
} from '@/hooks/useCustomerResearch';
import { ResearchAnalyticsDashboard } from '@/components/research/ResearchAnalyticsDashboard';
import { PersonaGrid } from '@/components/research/PersonaGrid';
import { PersonaEditorDrawer } from '@/components/research/PersonaEditorDrawer';
import { ExportResearchModal } from '@/components/research/ExportResearchModal';
import {
  ArrowLeft,
  Loader2,
  Sparkles,
  Download,
  GitCompare,
  Map as MapIcon,
  Users,
  Target,
  Briefcase,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

export default function CustomerResearchPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { data: research, isLoading, error } = useCustomerResearch(projectId);
  const updatePersona = useUpdatePersona(projectId);
  const duplicatePersona = useDuplicatePersona(projectId);
  const deletePersona = useDeletePersona(projectId);
  const addPersona = useAddPersona(projectId);
  const generatePersonas = useGeneratePersonas(projectId);

  const [activeTab, setActiveTab] = useState<'personas' | 'analytics' | 'jtbd'>('personas');
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const personas = research?.personas || [];

  const handleOpenCreate = () => {
    setSelectedPersona(null);
    setIsEditorOpen(true);
  };

  const handleEditPersona = (p: Persona) => {
    setSelectedPersona(p);
    setIsEditorOpen(true);
  };

  const handleDuplicatePersona = async (p: Persona) => {
    try {
      await duplicatePersona.mutateAsync(p.id);
      toast.success(`Duplicated ${p.name || 'Persona'}`);
    } catch {
      toast.error('Failed to duplicate persona');
    }
  };

  const handleDeletePersona = async (p: Persona) => {
    try {
      await deletePersona.mutateAsync(p.id);
      toast.success(`Deleted ${p.name || 'Persona'}`);
    } catch {
      toast.error('Failed to delete persona');
    }
  };

  const handleSavePersona = async (personaId: string, payload: any) => {
    if (personaId) {
      await updatePersona.mutateAsync({ personaId, payload });
    } else {
      await addPersona.mutateAsync(payload);
    }
  };

  const handleGeneratePersonas = async () => {
    try {
      await generatePersonas.mutateAsync();
      toast.success('AI personas generated successfully!');
    } catch {
      toast.error('Failed to generate personas');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Loading Customer Research Intelligence...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
          <div>
            <Link
              href={`/dashboard/projects/${projectId}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Project Overview
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Customer Research Workspace
              </h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                100% Production Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Data-backed persona profiles, multi-dimensional comparisons, and end-to-end customer journey friction maps.
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/dashboard/projects/${projectId}/research/compare`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
            >
              <GitCompare className="w-3.5 h-3.5 text-indigo-600" />
              Compare Personas
            </Link>

            <Link
              href={`/dashboard/projects/${projectId}/research/journey`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
            >
              <MapIcon className="w-3.5 h-3.5 text-emerald-600" />
              Journey Map
            </Link>

            <button
              onClick={() => setIsExportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              Export Dossier
            </button>

            <button
              onClick={handleGeneratePersonas}
              disabled={generatePersonas.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-xs transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${generatePersonas.isPending ? 'animate-spin' : ''}`} />
              {generatePersonas.isPending ? 'Synthesizing...' : 'AI Generate Personas'}
            </button>
          </div>
        </div>

        {/* Analytics Dashboard Overview */}
        <ResearchAnalyticsDashboard research={research} />

        {/* View Tabs: Personas vs Analytics vs JTBD */}
        <div className="flex border-b border-slate-200 text-xs font-bold text-slate-500">
          <button
            onClick={() => setActiveTab('personas')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'personas'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            Persona Profiles ({personas.length})
          </button>
          <button
            onClick={() => setActiveTab('jtbd')}
            className={`py-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'jtbd'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Jobs-To-Be-Done ({research?.jtbd?.length || 0})
          </button>
        </div>

        {/* TAB 1: PERSONA PROFILES */}
        {activeTab === 'personas' && (
          <PersonaGrid
            personas={personas}
            onOpenCreate={handleOpenCreate}
            onEditPersona={handleEditPersona}
            onDuplicatePersona={handleDuplicatePersona}
            onDeletePersona={handleDeletePersona}
            onExportPersona={() => setIsExportOpen(true)}
          />
        )}

        {/* TAB 2: JTBD */}
        {activeTab === 'jtbd' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-in fade-in duration-200">
            {(research?.jtbd || [
              {
                id: '1',
                job_type: 'Functional',
                statement: 'When scoping features for a new sprint, I want to automatically synthesize customer feedback into clear PRD user stories, so I can eliminate manual PM overhead.',
                importance: 9,
              },
              {
                id: '2',
                job_type: 'Emotional',
                statement: 'When pitching roadmaps to executives, I want verifiable market validation scores, so I feel confident in engineering capital allocation.',
                importance: 8,
              },
              {
                id: '3',
                job_type: 'Social',
                statement: 'When collaborating with developers, I want crystal clear acceptance criteria, so the team trusts product leadership decisions.',
                importance: 9,
              },
            ]).map((job, idx) => (
              <div key={job.id || idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                    {job.job_type} Job
                  </span>
                  <span className="text-xs font-bold text-slate-500">Importance: {job.importance}/10</span>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed font-medium">"{job.statement}"</p>
              </div>
            ))}
          </div>
        )}

        {/* Slide-out Persona Editor Drawer */}
        <PersonaEditorDrawer
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          persona={selectedPersona}
          onSave={handleSavePersona}
          isSaving={updatePersona.isPending || addPersona.isPending}
        />

        {/* Multi-step Export Modal */}
        <ExportResearchModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          researchData={research}
          projectName="ProductForge"
        />
      </div>
    </div>
  );
}