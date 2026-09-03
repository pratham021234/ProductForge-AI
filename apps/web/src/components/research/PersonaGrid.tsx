'use client';

import React, { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Persona } from '@/hooks/useCustomerResearch';
import { PersonaCard } from './PersonaCard';
import {
  Search,
  Filter,
  Grid,
  List,
  Plus,
  GitCompare,
  X,
  Sparkles,
  ArrowRight,
  User,
} from 'lucide-react';

interface PersonaGridProps {
  personas: Persona[];
  onOpenCreate?: () => void;
  onEditPersona?: (persona: Persona) => void;
  onDuplicatePersona?: (persona: Persona) => void;
  onDeletePersona?: (persona: Persona) => void;
  onExportPersona?: (persona: Persona) => void;
  className?: string;
}

export const PersonaGrid: React.FC<PersonaGridProps> = ({
  personas,
  onOpenCreate,
  onEditPersona,
  onDuplicatePersona,
  onDeletePersona,
  onExportPersona,
  className = '',
}) => {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name' | 'primary'>('primary');
  const [selectedForCompare, setSelectedForCompare] = useState<Persona[]>([]);

  const filteredPersonas = useMemo(() => {
    let result = personas.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.role && p.role.toLowerCase().includes(q)) ||
        (p.summary && p.summary.toLowerCase().includes(q)) ||
        (p.goals && p.goals.some((g) => g.toLowerCase().includes(q))) ||
        (p.pain_points && p.pain_points.some((pain) => pain.toLowerCase().includes(q)));

      const matchesType =
        typeFilter === 'all' || p.persona_type === typeFilter;

      return matchesSearch && matchesType;
    });

    result.sort((a, b) => {
      if (sortBy === 'primary') {
        if (a.is_primary && !b.is_primary) return -1;
        if (!a.is_primary && b.is_primary) return 1;
        return 0;
      }
      if (sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      }
      if (sortBy === 'newest') {
        return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.created_at || '').getTime() - new Date(b.created_at || '').getTime();
      }
      return 0;
    });

    return result;
  }, [personas, searchQuery, typeFilter, sortBy]);

  const handleToggleCompare = (p: Persona) => {
    if (selectedForCompare.some((item) => item.id === p.id)) {
      setSelectedForCompare(selectedForCompare.filter((item) => item.id !== p.id));
    } else {
      if (selectedForCompare.length >= 4) {
        alert('You can select up to 4 personas for side-by-side comparison.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, p]);
    }
  };

  const handleLaunchCompare = () => {
    const ids = selectedForCompare.map((p) => p.id).join(',');
    router.push(`/dashboard/projects/${projectId}/research/compare?ids=${ids}`);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Search, Filter, View Mode & Create Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div className="flex flex-1 items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search personas by name, role, pain points..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Persona Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Persona Types</option>
            <option value="primary">Primary ICP</option>
            <option value="secondary">Secondary User</option>
            <option value="decision_maker">Decision Maker</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          >
            <option value="primary">Sort: Primary First</option>
            <option value="name">Sort: Name (A-Z)</option>
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
        </div>

        {/* View Mode Switcher & Create Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {onOpenCreate && (
            <button
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Persona
            </button>
          )}
        </div>
      </div>

      {/* Grid or List of Personas */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPersonas.map((persona) => {
            const isSelected = selectedForCompare.some((p) => p.id === persona.id);
            return (
              <PersonaCard
                key={persona.id}
                persona={persona}
                isSelectedForCompare={isSelected}
                onToggleCompare={handleToggleCompare}
                onEdit={onEditPersona}
                onDuplicate={onDuplicatePersona}
                onDelete={onDeletePersona}
                onExport={onExportPersona}
              />
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPersonas.map((persona) => {
            const isSelected = selectedForCompare.some((p) => p.id === persona.id);
            return (
              <PersonaCard
                key={persona.id}
                persona={persona}
                isSelectedForCompare={isSelected}
                onToggleCompare={handleToggleCompare}
                onEdit={onEditPersona}
                onDuplicate={onDuplicatePersona}
                onDelete={onDeletePersona}
                onExport={onExportPersona}
                className="flex-row items-center gap-4"
              />
            );
          })}
        </div>
      )}

      {filteredPersonas.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/50 p-12 text-center">
          <User className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No personas found</h3>
          <p className="text-xs text-slate-500 mt-1">Try changing your filters or create a new persona.</p>
        </div>
      )}

      {/* Floating Comparison Tray */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 rounded-2xl bg-slate-950/95 text-white px-5 py-3.5 shadow-2xl border border-slate-800 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center gap-2 text-xs font-bold">
            <GitCompare className="w-4 h-4 text-indigo-400" />
            <span>{selectedForCompare.length} of 4 Personas Selected</span>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedForCompare.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200"
              >
                {p.name}
                <button onClick={() => handleToggleCompare(p)} className="hover:text-rose-400 ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <button
            onClick={handleLaunchCompare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 shadow-sm transition-all"
          >
            Launch Comparison
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
