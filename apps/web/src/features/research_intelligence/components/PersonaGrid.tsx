import React from 'react';
import { Users, Quote, Target, AlertTriangle, Lightbulb, Crosshair, Wrench } from 'lucide-react';

export function PersonaGrid({ personas }: { personas: Array<Record<string, any>> }) {
  if (!personas || personas.length === 0) return null;

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Users className="w-5 h-5 text-indigo-600" /> Target Personas
      </h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {personas.map((persona) => (
          <div key={persona.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col h-full hover:shadow-md transition-shadow">
            <div className="bg-indigo-50 border-b border-indigo-100 p-5">
              <h4 className="text-lg font-bold text-gray-900">{persona.name || 'Unnamed'}</h4>
              <p className="text-sm font-medium text-indigo-700">{persona.role}</p>
            </div>
            
            {persona.summary && (
              <div className="px-5 pt-5 pb-3">
                <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                  <Quote className="w-5 h-5 text-gray-300 shrink-0 absolute top-3 left-3" />
                  <p className="text-sm text-gray-700 italic pl-6 leading-relaxed relative z-10">"{persona.summary}"</p>
                </div>
              </div>
            )}

            <div className="p-5 space-y-5 grow">
              {persona.goals?.length > 0 && (
                <div>
                  <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2"><Target className="w-3.5 h-3.5 text-blue-500" /> Goals</h5>
                  <ul className="space-y-1">
                    {persona.goals.map((g: string, i: number) => <li key={i} className="text-sm text-gray-700 flex items-start gap-2"><span className="text-blue-500 shrink-0">→</span><span>{g}</span></li>)}
                  </ul>
                </div>
              )}
              
              {persona.pain_points?.length > 0 && (
                <div>
                  <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2"><AlertTriangle className="w-3.5 h-3.5 text-red-500" /> Pain Points</h5>
                  <ul className="space-y-1">
                    {persona.pain_points.map((p: string, i: number) => <li key={i} className="text-sm text-gray-700 flex items-start gap-2"><span className="text-red-500 shrink-0">→</span><span>{p}</span></li>)}
                  </ul>
                </div>
              )}
              
              {persona.motivations?.length > 0 && (
                <div>
                  <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2"><Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Motivations</h5>
                  <ul className="space-y-1">
                    {persona.motivations.map((m: string, i: number) => <li key={i} className="text-sm text-gray-700 flex items-start gap-2"><span className="text-amber-500 shrink-0">→</span><span>{m}</span></li>)}
                  </ul>
                </div>
              )}

              {persona.challenges?.length > 0 && (
                <div>
                  <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2"><Crosshair className="w-3.5 h-3.5 text-purple-500" /> Challenges</h5>
                  <ul className="space-y-1">
                    {persona.challenges.map((c: string, i: number) => <li key={i} className="text-sm text-gray-700 flex items-start gap-2"><span className="text-purple-500 shrink-0">→</span><span>{c}</span></li>)}
                  </ul>
                </div>
              )}
            </div>

            {persona.preferred_tools?.length > 0 && (
              <div className="bg-gray-50 p-4 border-t border-gray-100">
                <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2"><Wrench className="w-3.5 h-3.5 text-gray-400" /> Preferred Tools</h5>
                <div className="flex flex-wrap gap-2">
                  {persona.preferred_tools.map((t: string, i: number) => (
                    <span key={i} className="text-xs font-medium text-gray-600 bg-white border border-gray-200 px-2.5 py-1 rounded-md shadow-sm">{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
