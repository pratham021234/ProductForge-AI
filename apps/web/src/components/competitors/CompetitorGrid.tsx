'use client';

import React, { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Competitor } from '@/hooks/useCompetitors';
import { CompetitorCard } from './CompetitorCard';
import {
  Search,
  Filter,
  GitCompare,
  X,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

interface CompetitorGridProps {
  competitors: Competitor[];
  isLoading?: boolean;
}

export const CompetitorGrid: React.FC<CompetitorGridProps> = ({
  competitors,
  isLoading = false,
}) => {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [searchQuery, setSearchQuery] = useState('');
  const [threatFilter, setThreatFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedForCompare, setSelectedForCompare] = useState<Competitor[]>([]);

  // Unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    competitors.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [competitors]);

  const filteredCompetitors = useMemo(() => {
    return competitors.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (c.tagline && c.tagline.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesThreat =
        threatFilter === 'all' || (c.threat_level && c.threat_level.toLowerCase() === threatFilter.toLowerCase());

      const matchesCategory =
        categoryFilter === 'all' || (c.category && c.category.toLowerCase() === categoryFilter.toLowerCase());

      return matchesSearch && matchesThreat && matchesCategory;
    });
  }, [competitors, searchQuery, threatFilter, categoryFilter]);

  const handleToggleCompare = (comp: Competitor) => {
    if (selectedForCompare.some((c) => c.id === comp.id)) {
      setSelectedForCompare(selectedForCompare.filter((c) => c.id !== comp.id));
    } else {
      if (selectedForCompare.length >= 3) {
        alert('You can select a maximum of 3 competitors for side-by-side comparison.');
        return;
      }
      setSelectedForCompare([...selectedForCompare, comp]);
    }
  };

  const handleLaunchCompare = () => {
    const ids = selectedForCompare.map((c) => c.id).join(',');
    router.push(`/dashboard/projects/${projectId}/competitors/compare?ids=${ids}`);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by competitor name, feature, or tagline..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-4 py-2 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Threat Filter */}
          <select
            value={threatFilter}
            onChange={(e) => setThreatFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Threat Levels</option>
            <option value="critical">Critical Threat</option>
            <option value="high">High Threat</option>
            <option value="medium">Medium Threat</option>
            <option value="low">Low Threat</option>
          </select>

          {/* Category Filter */}
          {categories.length > 0 && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          {(searchQuery || threatFilter !== 'all' || categoryFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setThreatFilter('all');
                setCategoryFilter('all');
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCompetitors.map((comp) => {
          const isSelected = selectedForCompare.some((c) => c.id === comp.id);
          return (
            <CompetitorCard
              key={comp.id}
              competitor={comp}
              isSelectedForCompare={isSelected}
              onToggleCompare={handleToggleCompare}
              onViewDetails={(c) => {
                const ids = [c.id].join(',');
                router.push(`/dashboard/projects/${projectId}/competitors/compare?ids=${ids}`);
              }}
            />
          );
        })}
      </div>

      {filteredCompetitors.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white/50 p-12 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No competitors match your filter criteria</h3>
          <p className="text-xs text-slate-500 mt-1">Try clearing your search query or selecting all threat levels.</p>
        </div>
      )}

      {/* Floating Comparison Tray */}
      {selectedForCompare.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 rounded-2xl bg-slate-950/95 text-white px-5 py-3.5 shadow-2xl border border-slate-800 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center gap-2 text-xs font-bold">
            <GitCompare className="w-4 h-4 text-indigo-400" />
            <span>
              {selectedForCompare.length} of 3 Selected for Comparison
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedForCompare.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200"
              >
                {c.name}
                <button
                  onClick={() => handleToggleCompare(c)}
                  className="hover:text-rose-400 ml-0.5"
                >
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
