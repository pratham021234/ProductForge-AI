import React from 'react';
import { Module5FeaturePRD } from '../types';
import { Target, CheckCircle2, Layout, Users, AlertTriangle, Zap, RotateCcw } from 'lucide-react';
import { useRegenerateModule5PRD } from '../api';

export function PRDViewer({ prd, onBack }: { prd: Module5FeaturePRD, onBack: () => void }) {
  const regenerateMutation = useRegenerateModule5PRD();

  if (!prd) return null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-start bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <button onClick={onBack} className="text-gray-500 hover:text-gray-900 text-sm font-medium mb-4 flex items-center gap-1">
            &larr; Back to PRDs
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-gray-900">{prd.title}</h1>
            <span className="bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-md text-xs font-bold">
              v{prd.generation_version}.0
            </span>
          </div>
          <p className="text-gray-500 mt-2 max-w-2xl">{prd.purpose}</p>
        </div>
        
        <button 
          onClick={() => {
            if(confirm("This will replace the current PRD entirely. Are you sure?")) {
              regenerateMutation.mutate(prd.id);
            }
          }}
          disabled={regenerateMutation.isPending}
          className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <RotateCcw className={`w-4 h-4 ${regenerateMutation.isPending ? 'animate-spin' : ''}`} />
          {regenerateMutation.isPending ? 'Regenerating...' : 'Regenerate AI'}
        </button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column (Main Content) */}
        <div className="md:col-span-2 space-y-6">
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-500" /> Problem & Value
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-1">Problem Statement</h4>
                <p className="text-gray-800 text-sm leading-relaxed">{prd.problem_statement}</p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-1">Business Value</h4>
                <p className="text-gray-800 text-sm leading-relaxed">{prd.business_value}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" /> User Stories
            </h3>
            <div className="space-y-3">
              {prd.user_stories?.map(story => (
                <div key={story.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-gray-900 text-sm">{story.title}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      story.priority === 'High' ? 'bg-red-100 text-red-800' : 
                      story.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-200 text-gray-800'
                    }`}>
                      {story.priority}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm italic">"{story.description}"</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Acceptance Criteria
            </h3>
            <ul className="space-y-2">
              {prd.acceptance_criteria?.map(crit => (
                <li key={crit.id} className="flex items-start gap-2 text-sm text-gray-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <span>{crit.criterion}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-6">
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Layout className="w-5 h-5 text-indigo-500" /> Requirements
            </h3>
            
            <div className="mb-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Functional</h4>
              <ul className="space-y-1.5">
                {prd.functional_requirements?.map((req, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-gray-300">•</span> {req}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Non-Functional</h4>
              <ul className="space-y-1.5">
                {prd.non_functional_requirements?.map((req, i) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-gray-300">•</span> {req}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" /> Success Metrics
            </h3>
            <ul className="space-y-2">
              {prd.success_metrics?.map((metric, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 bg-amber-50/50 px-3 py-2 rounded-md border border-amber-100/50">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  {metric}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-red-50 p-6 rounded-xl border border-red-100 shadow-sm">
            <h3 className="font-bold text-red-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" /> Risks & Dependencies
            </h3>
            
            <div className="mb-4">
              <h4 className="text-xs font-bold text-red-800/70 uppercase mb-2">Dependencies</h4>
              <ul className="space-y-1">
                {prd.dependencies?.map((dep, i) => (
                  <li key={i} className="text-sm text-red-900">- {dep}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-red-800/70 uppercase mb-2">Risks</h4>
              <ul className="space-y-1">
                {prd.risks?.map((risk, i) => (
                  <li key={i} className="text-sm text-red-900">- {risk}</li>
                ))}
              </ul>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
