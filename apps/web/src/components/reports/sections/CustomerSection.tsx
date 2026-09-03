'use client';

import React from 'react';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { Users, Target, ArrowRightCircle } from 'lucide-react';

interface CustomerSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function CustomerSection({ sectionData, onRegenerate, isGenerating }: CustomerSectionProps) {
  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="customers" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Intelligence</h2>
        <EmptyState 
          title="Customer Research Unavailable"
          description="Run the Customer Research Engine (Module 3) to populate this section."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { target_icp = {}, personas = [], jtbd = [], user_journeys = [] } = data;

  return (
    <SectionContainer
      id="customers"
      title="Customer Research"
      sectionKey="customer_research"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      {/* ICP HERO */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <Target className="w-6 h-6 text-indigo-600" />
          <h3 className="text-lg font-bold text-indigo-950">Ideal Customer Profile (ICP)</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <span className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Company Size</span>
            <span className="font-semibold text-indigo-900">{target_icp?.company_size || 'N/A'}</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Industry</span>
            <span className="font-semibold text-indigo-900">{target_icp?.industry || 'N/A'}</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Geography</span>
            <span className="font-semibold text-indigo-900">{target_icp?.geography || 'Global'}</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Primary Buyer</span>
            <span className="font-semibold text-indigo-900">{target_icp?.primary_buyer || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* PERSONAS */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-500" />
          Target Personas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {personas.map((persona: any, idx: number) => (
            <div key={idx} className="bg-white border rounded-xl shadow-sm p-6 flex flex-col h-full">
              <div className="border-b pb-4 mb-4">
                <h4 className="text-xl font-bold text-gray-900">{persona.name}</h4>
                <p className="text-sm text-indigo-600 font-medium">{persona.role}</p>
              </div>
              
              <div className="space-y-4 flex-1">
                <div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Goals</span>
                  <ul className="list-disc pl-4 text-sm text-gray-700 space-y-1 marker:text-gray-300">
                    {persona.goals?.map((g: string, i: number) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
                
                <div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Pain Points</span>
                  <ul className="list-disc pl-4 text-sm text-red-700/80 space-y-1 marker:text-red-300">
                    {persona.pain_points?.map((p: string, i: number) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ))}
          {personas.length === 0 && <p className="text-sm text-gray-500 col-span-2">No personas found.</p>}
        </div>
      </div>

      {/* USER JOURNEY */}
      {user_journeys && user_journeys.length > 0 && (
        <div className="bg-white border rounded-xl shadow-sm p-6 overflow-x-auto">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900 mb-6">Conceptual User Journey</h3>
          
          <div className="flex items-start min-w-[600px] gap-2">
            {user_journeys[0]?.stages?.map((stage: any, idx: number) => (
              <React.Fragment key={idx}>
                <div className="flex-1 bg-gray-50 rounded-lg p-4 border border-gray-100 relative">
                  <span className="absolute -top-3 -left-3 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-sm">
                    {idx + 1}
                  </span>
                  <h4 className="font-bold text-gray-900 text-sm mb-2">{stage.name}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{stage.description}</p>
                </div>
                {idx < user_journeys[0].stages.length - 1 && (
                  <div className="flex items-center justify-center pt-8 text-gray-300 shrink-0">
                    <ArrowRightCircle className="w-5 h-5" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

    </SectionContainer>
  );
}
