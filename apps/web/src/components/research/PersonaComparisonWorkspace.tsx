'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';
import {
  PersonaComparisonResponse,
  Persona,
} from '@/hooks/useCustomerResearch';
import {
  GitCompare,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Layers,
  ArrowRight,
  TrendingUp,
  User,
} from 'lucide-react';

interface PersonaComparisonWorkspaceProps {
  comparison?: PersonaComparisonResponse;
  allPersonas?: Persona[];
  selectedIds?: string[];
  onTogglePersona?: (id: string) => void;
  isLoading?: boolean;
  className?: string;
}

export const PersonaComparisonWorkspace: React.FC<PersonaComparisonWorkspaceProps> = ({
  comparison,
  allPersonas = [],
  selectedIds = [],
  onTogglePersona,
  isLoading = false,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'radar' | 'insights'>('matrix');

  if (isLoading || !comparison) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs animate-pulse space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="grid grid-cols-3 gap-6">
          <div className="h-64 bg-slate-100 rounded-xl" />
          <div className="h-64 bg-slate-100 rounded-xl" />
          <div className="h-64 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  const { personas, radar_data, categories, insights } = comparison;

  // Format radar data for Recharts
  const radarChartData = radar_data.map((pt) => ({
    dimension: pt.dimension,
    ...pt.scores,
  }));

  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-md space-y-8 ${className}`}>
      {/* Header & Persona Selectors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Persona Comparison Matrix</h2>
            <p className="text-xs text-slate-500">Cross-examine behavioral drivers, toolstack overlap, and MVP friction</p>
          </div>
        </div>

        {/* Persona Selectors */}
        {allPersonas.length > 0 && onTogglePersona && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Compare:</span>
            {allPersonas.map((p) => {
              const isSelected = personas.some((compP) => compP.id === p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => onTogglePersona(p.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-300/50'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p.name || 'Persona'}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation Switcher */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-100/80 max-w-fit text-xs font-bold">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'matrix' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. Attribute Comparison Matrix
        </button>
        <button
          onClick={() => setActiveTab('radar')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'radar' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. Behavioral Radar Chart
        </button>
        <button
          onClick={() => setActiveTab('insights')}
          className={`px-4 py-2 rounded-xl transition-all ${
            activeTab === 'insights' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          3. AI MVP Recommendations
        </button>
      </div>

      {/* SECTION 1: ATTRIBUTE MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {categories.map((cat, cIdx) => (
            <div key={cIdx} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="p-4 bg-slate-50 border-b border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">{cat.category_name}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/50 text-slate-400 uppercase font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3 min-w-[200px]">Attribute</th>
                      {personas.map((p) => (
                        <th key={p.id} className="px-6 py-3 font-bold text-slate-900 min-w-[220px]">
                          {p.name} <span className="text-[10px] text-slate-400 font-normal">({p.role})</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {Object.entries(cat.attributes).map(([attrKey, personaValues], idx) => (
                      <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-3.5 font-bold text-slate-900">{attrKey}</td>
                        {personas.map((p) => {
                          const val = personaValues[p.name || ''];
                          return (
                            <td key={p.id} className="px-6 py-3.5 leading-relaxed">
                              {typeof val === 'string' ? val : JSON.stringify(val || '-')}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 2: RADAR CHART */}
      {activeTab === 'radar' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Multi-Dimensional Behavioral Radar</h3>
              <p className="text-xs text-slate-500">Price sensitivity, decision velocity, and risk tolerance benchmarking</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {personas.map((p, idx) => (
                <span key={p.id} className="inline-flex items-center gap-1 font-semibold" style={{ color: colors[idx % colors.length] }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[idx % colors.length] }} />
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" />
                {personas.map((p, idx) => (
                  <Radar
                    key={p.id}
                    name={p.name || `Persona ${idx + 1}`}
                    dataKey={p.name || `Persona ${idx + 1}`}
                    stroke={colors[idx % colors.length]}
                    fill={colors[idx % colors.length]}
                    fillOpacity={0.25}
                  />
                ))}
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* SECTION 3: AI RECOMMENDATIONS & OVERLAP */}
      {activeTab === 'insights' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Overlap vs Differences */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Overlap */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 pb-2 border-b border-emerald-200/60">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Shared Overlap & Common Ground</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                {insights.overlap_summary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-3 rounded-xl border border-emerald-100 shadow-2xs">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Differences */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 pb-2 border-b border-indigo-200/60">
                <Lightbulb className="w-4 h-4 text-indigo-600" />
                <span>Key Divergences & Priorities</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                {insights.differences_summary.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white p-3 rounded-xl border border-indigo-100 shadow-2xs">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* MVP Strategy Card */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>Recommended MVP Go-To-Market Strategy</span>
            </div>
            <p className="text-sm font-medium leading-relaxed">{insights.recommended_strategy}</p>
            <div className="pt-3 border-t border-slate-800 text-xs text-slate-300">
              <strong className="text-white">Primary MVP Focus Area:</strong> {insights.mvp_focus_area}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
