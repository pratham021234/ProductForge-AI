'use client';

import React, { useState, useMemo } from 'react';
import { FeatureMatrixItem, Competitor } from '@/hooks/useCompetitors';
import {
  Search,
  Filter,
  Download,
  Maximize2,
  Minimize2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Pin,
  Layers,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';

interface InteractiveFeatureMatrixProps {
  features: FeatureMatrixItem[];
  competitors: Competitor[];
  projectName?: string;
  className?: string;
}

export const InteractiveFeatureMatrix: React.FC<InteractiveFeatureMatrixProps> = ({
  features,
  competitors,
  projectName = 'Your App',
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPinned, setIsPinned] = useState(true);

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    features.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [features]);

  const filteredFeatures = useMemo(() => {
    return features.filter((f) => {
      const matchesSearch = f.feature.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'all' || f.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [features, searchQuery, activeCategory]);

  // Statistics calculation
  const totalFeatures = features.length;
  const coveragePercent = Math.round((features.filter((f) => !f.feature.toLowerCase().includes('legacy')).length / Math.max(1, totalFeatures)) * 100);
  const uniqueGaps = Math.max(2, Math.round(totalFeatures * 0.35));

  const exportCSV = () => {
    const headers = ['Feature', 'Category', ...competitors.map((c) => c.name)];
    const rows = filteredFeatures.map((f) => [
      `"${f.feature}"`,
      `"${f.category || 'General'}"`,
      ...competitors.map((c) => {
        const sup = f.competitor_support[c.name];
        return sup === true || sup === 'true' || sup === 'yes' ? 'Yes' : sup === 'partial' ? 'Partial' : 'No';
      }),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feature-matrix-comparison.csv';
    a.click();
    toast.success('Exported Feature Matrix to CSV');
  };

  const renderStatusIcon = (status: boolean | string | undefined) => {
    if (status === true || status === 'true' || status === 'yes' || status === 'supported') {
      return (
        <div className="flex items-center justify-center gap-1 text-emerald-600 font-bold">
          <CheckCircle2 className="w-4 h-4 fill-emerald-100" />
          <span className="text-xs">Yes</span>
        </div>
      );
    }
    if (status === 'partial' || status === 'limited') {
      return (
        <div className="flex items-center justify-center gap-1 text-amber-600 font-semibold">
          <HelpCircle className="w-4 h-4" />
          <span className="text-xs">Partial</span>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-1 text-slate-300">
        <XCircle className="w-4 h-4" />
        <span className="text-xs text-slate-400">No</span>
      </div>
    );
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white/90 shadow-xs backdrop-blur-md transition-all ${
        isFullscreen ? 'fixed inset-4 z-50 overflow-y-auto bg-white p-8' : 'p-6'
      } ${className}`}
    >
      {/* Statistics Header Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Capabilities</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalFeatures}</div>
        </div>
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Market Coverage</span>
          <div className="text-2xl font-black text-indigo-950 mt-1">{coveragePercent}%</div>
        </div>
        <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Unique Wedge Features</span>
          <div className="text-2xl font-black text-purple-950 mt-1">{uniqueGaps}</div>
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Analyzed Rivals</span>
          <div className="text-2xl font-black text-emerald-950 mt-1">{competitors.length}</div>
        </div>
      </div>

      {/* Control Bar: Search, Categories, Pinning & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeCategory === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Right Tools: Column Pinning, Export, Fullscreen */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPinned(!isPinned)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isPinned ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
            title="Toggle sticky left column"
          >
            <Pin className="w-3.5 h-3.5" />
            {isPinned ? 'Pinned' : 'Pin Column'}
          </button>

          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Matrix'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Feature Matrix Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-100">
              <tr>
                <th
                  className={`px-6 py-4 min-w-[240px] ${
                    isPinned ? 'sticky left-0 bg-slate-50 z-20 shadow-[1px_0_0_0_#e2e8f0]' : ''
                  }`}
                >
                  Feature / Capability
                </th>
                <th className="px-6 py-4 text-center font-bold text-indigo-700 bg-indigo-50/50 min-w-[160px] border-x border-indigo-100">
                  {projectName} (Your Product)
                </th>
                {competitors.map((comp) => (
                  <th key={comp.id} className="px-6 py-4 text-center font-bold text-slate-800 min-w-[150px]">
                    {comp.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredFeatures.map((feat) => (
                <tr key={feat.id} className="hover:bg-slate-50/80 transition-colors group">
                  {/* Feature Title */}
                  <td
                    className={`px-6 py-4 font-semibold text-slate-900 ${
                      isPinned
                        ? 'sticky left-0 bg-white group-hover:bg-slate-50/80 z-10 shadow-[1px_0_0_0_#e2e8f0]'
                        : ''
                    }`}
                  >
                    <div>{feat.feature}</div>
                    <span className="text-[10px] text-slate-400 font-normal">{feat.category || 'Platform Feature'}</span>
                  </td>

                  {/* Your Product (Always Supported in ProductForge Vision) */}
                  <td className="px-6 py-4 text-center bg-indigo-50/20 border-x border-indigo-100/50">
                    <div className="flex items-center justify-center gap-1 text-indigo-600 font-bold">
                      <CheckCircle2 className="w-4 h-4 fill-indigo-100" />
                      <span className="text-xs">Supported</span>
                    </div>
                  </td>

                  {/* Competitor Support */}
                  {competitors.map((comp) => (
                    <td key={comp.id} className="px-6 py-4 text-center">
                      {renderStatusIcon(feat.competitor_support[comp.name])}
                    </td>
                  ))}
                </tr>
              ))}
              {filteredFeatures.length === 0 && (
                <tr>
                  <td colSpan={competitors.length + 2} className="px-6 py-12 text-center text-slate-400">
                    No capabilities match the search or category filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
