'use client';

import React from 'react';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import MermaidDiagram from '../MermaidDiagram';
import { Database, Server, Globe, Layout, Layers, ShieldCheck } from 'lucide-react';

interface ArchitectureSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function ArchitectureSection({ sectionData, onRegenerate, isGenerating }: ArchitectureSectionProps) {
  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="architecture" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Technical Architecture</h2>
        <EmptyState 
          title="Architecture Unavailable"
          description="Run the Architecture Engineering Engine (Module 6) to generate system design."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { stack_recommendations = {}, diagrams = {} } = data;

  const stackIcons: Record<string, any> = {
    frontend: Layout,
    backend: Server,
    database: Database,
    infrastructure: Globe,
    ai: Layers,
    security: ShieldCheck
  };

  return (
    <SectionContainer
      id="architecture"
      title="Technical Architecture"
      sectionKey="technical_architecture"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      {/* SYSTEM FLOW DIAGRAM */}
      {diagrams.system_flow && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">System Architecture Flow</h3>
          <MermaidDiagram chart={diagrams.system_flow} id="arch-flow" />
        </div>
      )}

      {/* RECOMMENDED STACK */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900 mb-4">Recommended Technology Stack</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Object.entries(stack_recommendations).map(([layer, recommendation]: [string, any]) => {
            const Icon = stackIcons[layer.toLowerCase()] || Layers;
            return (
              <div key={layer} className="bg-white border rounded-xl shadow-sm p-6 flex flex-col h-full hover:border-indigo-200 hover:shadow-md transition">
                <div className="flex items-center gap-3 mb-4 border-b pb-4">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 capitalize">{layer}</h4>
                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{recommendation.primary_technology || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-4 leading-relaxed">{recommendation.rationale}</p>
                  {recommendation.alternatives && recommendation.alternatives.length > 0 && (
                    <div>
                      <span className="text-xs font-bold text-gray-400 uppercase">Alternatives:</span>
                      <p className="text-xs text-gray-500 mt-1">{recommendation.alternatives.join(', ')}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ER DIAGRAM / SCHEMA */}
      {diagrams.entity_relationship && (
        <div className="space-y-4 pt-8">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">Database Schema (ER Diagram)</h3>
          <MermaidDiagram chart={diagrams.entity_relationship} id="arch-er" />
        </div>
      )}

    </SectionContainer>
  );
}
