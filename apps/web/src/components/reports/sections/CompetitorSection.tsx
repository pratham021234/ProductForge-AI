'use client';

import React, { useState } from 'react';
import { Scorecard, ScorecardGrid } from '../Scorecard';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { ChevronDown, ChevronUp, ExternalLink, Check, X } from 'lucide-react';

interface CompetitorSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function CompetitorSection({ sectionData, onRegenerate, isGenerating }: CompetitorSectionProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    matrix: true,
    pricing: true,
    gaps: true
  });

  const toggle = (key: string) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="competitors" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Competitor Intelligence</h2>
        <EmptyState 
          title="Competitors Unavailable"
          description="Run the Competitor Intelligence Engine (Module 2) to populate this section."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { competitors = [], market_analysis = {}, competitive_positioning = {}, feature_matrix = {} } = data;
  const { all_features = [], competitor_matrix = {} } = feature_matrix;

  return (
    <SectionContainer
      id="competitors"
      title="Competitor Intelligence"
      sectionKey="competitor_intelligence"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >
      {/* OVERVIEW SCORECARDS */}
      <ScorecardGrid>
        <Scorecard 
          label="Total Competitors Found" 
          value={competitors.length || 0} 
          color="indigo"
        />
        <Scorecard 
          label="Market Density" 
          value={market_analysis?.market_density || 'Unknown'} 
          color="gray"
        />
        <Scorecard 
          label="Positioning Strategy" 
          value={competitive_positioning?.recommended_strategy?.replace(/_/g, ' ') || 'Unknown'} 
          color="green"
        />
      </ScorecardGrid>

      {/* COMPETITOR OVERVIEW TABLE */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition" onClick={() => toggle('overview')}>
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">Competitor Overview</h3>
          {expanded['overview'] !== false ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
        </div>
        
        {expanded['overview'] !== false && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50/50">
                <tr>
                  <th className="px-6 py-3 font-semibold">Competitor</th>
                  <th className="px-6 py-3 font-semibold">Type</th>
                  <th className="px-6 py-3 font-semibold">Target Market</th>
                  <th className="px-6 py-3 font-semibold">Key Strengths</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {competitors.map((comp: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 font-bold text-gray-900">
                      <div className="flex items-center gap-2">
                        {comp.name}
                        {comp.url && (
                          <a href={comp.url} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-indigo-600">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {comp.type || 'Direct'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{comp.target_market?.substring(0, 40) || 'N/A'}...</td>
                    <td className="px-6 py-4 text-gray-600 truncate max-w-xs">{comp.key_strengths?.join(', ') || 'N/A'}</td>
                  </tr>
                ))}
                {competitors.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No competitors identified.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FEATURE COMPARISON MATRIX */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition" onClick={() => toggle('matrix')}>
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">Feature Comparison Matrix</h3>
          {expanded['matrix'] ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
        </div>
        
        {expanded['matrix'] && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-gray-900 uppercase bg-gray-50/50 border-b">
                <tr>
                  <th className="px-6 py-4 font-bold sticky left-0 bg-gray-50 shadow-[1px_0_0_0_#e5e7eb] z-10">Feature</th>
                  {competitors.map((c: any) => (
                    <th key={c.name} className="px-6 py-4 font-bold text-center">{c.name}</th>
                  ))}
                  <th className="px-6 py-4 font-bold text-center text-indigo-700 bg-indigo-50/50 shadow-[-1px_0_0_0_#e5e7eb] sticky right-0">Your Idea</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {all_features.map((feature: string, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50/30 transition">
                    <td className="px-6 py-3 text-gray-700 font-medium sticky left-0 bg-white shadow-[1px_0_0_0_#e5e7eb] z-10">
                      {feature}
                    </td>
                    {competitors.map((c: any) => {
                      const hasFeature = competitor_matrix[c.name]?.[feature];
                      return (
                        <td key={c.name} className="px-6 py-3 text-center">
                          {hasFeature ? 
                            <Check className="w-5 h-5 text-green-500 mx-auto" /> : 
                            <X className="w-5 h-5 text-red-200 mx-auto" />
                          }
                        </td>
                      );
                    })}
                    <td className="px-6 py-3 text-center bg-indigo-50/30 shadow-[-1px_0_0_0_#e5e7eb] sticky right-0">
                      {/* Assuming the proposed idea aims to implement these core features */}
                      <Check className="w-5 h-5 text-indigo-500 mx-auto" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MARKET GAPS */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition" onClick={() => toggle('gaps')}>
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">Identified Market Gaps</h3>
          {expanded['gaps'] ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
        </div>
        
        {expanded['gaps'] && (
          <div className="p-6">
            {market_analysis?.opportunities?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {market_analysis.opportunities.map((gap: string, idx: number) => (
                  <div key={idx} className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-100">
                    <p className="text-sm text-indigo-900 font-medium leading-relaxed">{gap}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No specific market gaps identified in the analysis.</p>
            )}
          </div>
        )}
      </div>

    </SectionContainer>
  );
}
