'use client';

import React from 'react';
import { ExecutiveAnalysis } from '@/lib/api/reports';
import EmptyState from '../EmptyState';
import { Scorecard, ScorecardGrid } from '../Scorecard';

interface ExecutiveSummarySectionProps {
  analysis?: ExecutiveAnalysis;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function ExecutiveSummarySection({ analysis, onGenerate, isGenerating }: ExecutiveSummarySectionProps) {
  if (!analysis || analysis.generation_status !== 'COMPLETED') {
    return (
      <div id="overview" className="scroll-mt-24 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Executive Summary</h2>
        </div>
        <EmptyState 
          title="Executive Intelligence Pending"
          description="The AI Chief Product Officer needs to analyze the aggregated data to provide a strategic recommendation."
          actionLabel="Generate Executive Analysis"
          onAction={onGenerate}
          isGenerating={isGenerating || analysis?.generation_status === 'PENDING'}
        />
      </div>
    );
  }

  const { score_breakdown } = analysis;

  return (
    <div id="overview" className="scroll-mt-24 space-y-8">
      
      {/* HEADER HERO */}
      <div className="bg-gradient-to-br from-indigo-900 via-gray-900 to-black rounded-2xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <svg width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-10">
          <div className="max-w-2xl">
            <h2 className="text-sm font-bold tracking-widest uppercase text-indigo-300 mb-3">Strategic Recommendation</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold mb-4 leading-tight">
              {analysis.decision === 'PROCEED' ? 'Strong Opportunity to Build' :
               analysis.decision === 'PROCEED_WITH_CAUTION' ? 'Proceed With Strategy Adjustments' :
               analysis.decision === 'VALIDATE_FIRST' ? 'Requires Further Validation' :
               'High Risk - Reconsider Strategy'}
            </h3>
            <p className="text-lg text-indigo-100/90 leading-relaxed">
              {analysis.executive_summary}
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center shrink-0 shadow-2xl">
            <div className="text-sm text-indigo-200 font-medium uppercase tracking-widest mb-1">Opportunity Score</div>
            <div className="text-7xl font-black mb-2 tracking-tighter">{analysis.overall_score}<span className="text-3xl text-white/40">/100</span></div>
            <div className={`text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full inline-block mt-2 ${
              analysis.decision === 'PROCEED' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
              analysis.decision === 'PROCEED_WITH_CAUTION' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30' :
              analysis.decision === 'VALIDATE_FIRST' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
              'bg-red-500/20 text-red-300 border border-red-500/30'
            }`}>
              {analysis.decision?.replace(/_/g, ' ')}
            </div>
          </div>
        </div>
      </div>

      {/* SCORECARDS */}
      {score_breakdown && (
        <ScorecardGrid>
          <Scorecard 
            label="Problem Severity" 
            value={score_breakdown.problem_severity * 10} 
            unit="/100" 
            color={score_breakdown.problem_severity >= 7 ? 'green' : score_breakdown.problem_severity >= 5 ? 'orange' : 'red'}
          />
          <Scorecard 
            label="Market Opportunity" 
            value={score_breakdown.market_opportunity * 10} 
            unit="/100" 
            color={score_breakdown.market_opportunity >= 7 ? 'green' : score_breakdown.market_opportunity >= 5 ? 'orange' : 'red'}
          />
          <Scorecard 
            label="Demand Evidence" 
            value={score_breakdown.demand_evidence * 10} 
            unit="/100" 
            color={score_breakdown.demand_evidence >= 7 ? 'green' : score_breakdown.demand_evidence >= 5 ? 'orange' : 'red'}
          />
          <Scorecard 
            label="MVP Feasibility" 
            value={score_breakdown.mvp_feasibility * 10} 
            unit="/100" 
            color={score_breakdown.mvp_feasibility >= 7 ? 'green' : score_breakdown.mvp_feasibility >= 5 ? 'orange' : 'red'}
          />
        </ScorecardGrid>
      )}

    </div>
  );
}
