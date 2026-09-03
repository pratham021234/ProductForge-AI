'use client';

import React from 'react';
import { Scorecard, ScorecardGrid } from '../Scorecard';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { 
  Radar, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, Tooltip 
} from 'recharts';

interface ValidationSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function ValidationSection({ sectionData, onRegenerate, isGenerating }: ValidationSectionProps) {
  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="validation" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Idea Validation</h2>
        <EmptyState 
          title="Validation Unavailable"
          description="Run the Idea Validation Engine (Module 1) in your project to populate this section."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { scores, analysis } = data;

  // Prepare radar chart data
  const radarData = [
    { subject: 'Problem', A: scores?.problem_severity || 0, fullMark: 10 },
    { subject: 'Market', A: scores?.market_opportunity || 0, fullMark: 10 },
    { subject: 'Demand', A: scores?.demand_evidence || 0, fullMark: 10 },
    { subject: 'Competition', A: scores?.competitive_landscape || 0, fullMark: 10 },
    { subject: 'Differentiation', A: scores?.differentiation_potential || 0, fullMark: 10 },
    { subject: 'Feasibility', A: scores?.technical_feasibility || 0, fullMark: 10 },
  ];

  return (
    <SectionContainer
      id="validation"
      title="Idea Validation"
      sectionKey="idea_validation"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      <ScorecardGrid>
        <Scorecard 
          label="Validation Score" 
          value={scores?.overall_validation_score || 0} 
          unit="/100"
          color="indigo"
          description={scores?.overall_validation_score > 70 ? 'Strong validation signal.' : 'Requires more evidence.'}
        />
        <Scorecard 
          label="Problem Severity" 
          value={scores?.problem_severity || 0} 
          unit="/10"
          color="gray"
        />
        <Scorecard 
          label="Market Opportunity" 
          value={scores?.market_opportunity || 0} 
          unit="/10"
          color="gray"
        />
        <Scorecard 
          label="Demand Evidence" 
          value={scores?.demand_evidence || 0} 
          unit="/10"
          color="gray"
        />
      </ScorecardGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        
        {/* RADAR CHART */}
        <div className="bg-white rounded-xl border p-6 shadow-sm flex flex-col">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-4 text-center">Validation Dimensions</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 500 }} />
                <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#4f46e5', fontWeight: 'bold' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ANALYSIS BLOCKS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border p-6 shadow-sm h-full">
            <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-4">Strategic Analysis</h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="text-md font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  Key Strengths
                </h4>
                <p className="text-gray-700 text-sm leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                  {analysis?.strengths || 'No strengths analyzed.'}
                </p>
              </div>

              <div>
                <h4 className="text-md font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  Primary Weaknesses & Risks
                </h4>
                <p className="text-gray-700 text-sm leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                  {analysis?.weaknesses || 'No weaknesses analyzed.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionContainer>
  );
}
