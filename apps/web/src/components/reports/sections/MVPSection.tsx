'use client';

import React, { useState } from 'react';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { 
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';

interface MVPSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function MVPSection({ sectionData, onRegenerate, isGenerating }: MVPSectionProps) {
  const [expanded, setExpanded] = useState(true);

  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="mvp" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">MVP Strategy</h2>
        <EmptyState 
          title="MVP Strategy Unavailable"
          description="Run the MVP Strategy Engine (Module 5) to generate feature prioritization."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { mvp_scope = {}, prioritized_features = [] } = data;

  // Prepare scatter data: Y = Impact, X = Effort
  const scatterData = prioritized_features.map((f: any) => ({
    name: f.name,
    impact: f.impact_score || 5,
    effort: f.effort_score || 5,
    priority: f.priority,
    z: 100 // bubble size
  }));

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'p1':
      case 'high':
        return '#ef4444'; // red
      case 'p2':
      case 'medium':
        return '#f59e0b'; // amber
      case 'p3':
      case 'low':
        return '#3b82f6'; // blue
      default:
        return '#9ca3af'; // gray
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border shadow-lg rounded-lg text-sm max-w-xs">
          <p className="font-bold text-gray-900 mb-1">{data.name}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div><span className="text-gray-500 block">Impact</span><span className="font-semibold">{data.impact}/10</span></div>
            <div><span className="text-gray-500 block">Effort</span><span className="font-semibold">{data.effort}/10</span></div>
            <div className="col-span-2"><span className="text-gray-500 block">Priority</span>
              <span className={`font-semibold uppercase ${
                data.priority === 'P1' ? 'text-red-600' : 'text-gray-700'
              }`}>{data.priority}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <SectionContainer
      id="mvp"
      title="MVP Strategy & Scope"
      sectionKey="mvp_strategy"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      {/* MATRIX CHART */}
      <div className="bg-white rounded-xl border p-6 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-6 text-center">Impact vs Effort Matrix</h3>
        
        <div className="h-[400px] w-full relative">
          {/* Quadrant labels */}
          <div className="absolute top-4 left-10 text-xs font-bold text-green-600/50 bg-green-50 px-2 py-1 rounded">Quick Wins (High Impact, Low Effort)</div>
          <div className="absolute top-4 right-4 text-xs font-bold text-indigo-600/50 bg-indigo-50 px-2 py-1 rounded">Strategic (High Impact, High Effort)</div>
          <div className="absolute bottom-10 left-10 text-xs font-bold text-gray-500/50 bg-gray-50 px-2 py-1 rounded">Fill-ins (Low Impact, Low Effort)</div>
          <div className="absolute bottom-10 right-4 text-xs font-bold text-red-600/50 bg-red-50 px-2 py-1 rounded">Avoid (Low Impact, High Effort)</div>

          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis type="number" dataKey="effort" name="Effort" domain={[0, 10]} label={{ value: 'Effort (0-10) →', position: 'bottom' }} />
              <YAxis type="number" dataKey="impact" name="Impact" domain={[0, 10]} label={{ value: 'Impact (0-10) ↑', angle: -90, position: 'insideLeft' }} />
              <ZAxis type="number" range={[100, 300]} />
              <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name="Features" data={scatterData}>
                {scatterData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={getPriorityColor(entry.priority)} fillOpacity={0.7} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* FEATURE LIST */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div 
          className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition" 
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-gray-500" />
            <h3 className="text-sm font-bold uppercase tracking-wide text-gray-900">Feature Backlog</h3>
          </div>
          {expanded ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
        </div>
        
        {expanded && (
          <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {prioritized_features.map((feature: any, idx: number) => (
              <div key={idx} className="p-4 hover:bg-gray-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 font-bold rounded-full border ${
                      feature.priority === 'P1' ? 'bg-red-50 text-red-700 border-red-200' :
                      feature.priority === 'P2' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                      'bg-gray-50 text-gray-600 border-gray-200'
                    }`}>
                      {feature.priority}
                    </span>
                    <h4 className="font-bold text-gray-900">{feature.name}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
                <div className="flex sm:flex-col gap-4 sm:gap-1 sm:text-right shrink-0 bg-white sm:bg-transparent p-2 sm:p-0 rounded border sm:border-none text-xs">
                  <div><span className="text-gray-500 uppercase tracking-wider block sm:inline sm:mr-2">Impact:</span><span className="font-bold text-gray-900">{feature.impact_score}/10</span></div>
                  <div><span className="text-gray-500 uppercase tracking-wider block sm:inline sm:mr-2">Effort:</span><span className="font-bold text-gray-900">{feature.effort_score}/10</span></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </SectionContainer>
  );
}
