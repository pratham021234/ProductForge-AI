import React from 'react';
import { VisFeature } from '../types';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';

export function PriorityMatrix({ features, onFeatureClick }: { features: VisFeature[], onFeatureClick: (f: VisFeature) => void }) {
  // We plot Effort on X-axis and Impact on Y-axis
  
  const getQuadrantColor = (effort: number, impact: number) => {
    // Middle points are 5 on a scale of 1-10
    if (impact >= 5 && effort < 5) return '#10b981'; // Quick Wins (Emerald)
    if (impact >= 5 && effort >= 5) return '#3b82f6'; // Strategic (Blue)
    if (impact < 5 && effort < 5) return '#f59e0b'; // Fill-ins (Yellow)
    return '#ef4444'; // Avoid (Red)
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as VisFeature;
      return (
        <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 max-w-[250px]">
          <h4 className="font-bold text-gray-900 text-sm mb-1">{data.name}</h4>
          <p className="text-xs text-gray-500 mb-3">{data.moscow_category}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="block text-gray-400">Impact</span>
              <span className="font-bold">{data.rice_impact}</span>
            </div>
            <div>
              <span className="block text-gray-400">Effort</span>
              <span className="font-bold">{data.rice_effort}</span>
            </div>
            <div>
              <span className="block text-gray-400">Confidence</span>
              <span className="font-bold">{data.rice_confidence}%</span>
            </div>
            <div>
              <span className="block text-gray-400">RICE</span>
              <span className="font-bold text-indigo-600">{data.rice_score.toFixed(1)}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Priority Matrix</h2>
        <p className="text-sm text-gray-500">Impact vs Effort Analysis</p>
      </div>
      
      <div className="relative h-[600px]">
        {/* Quadrant Labels */}
        <div className="absolute top-4 left-8 text-emerald-700/50 font-black text-2xl uppercase tracking-widest z-0 pointer-events-none">Quick Wins</div>
        <div className="absolute top-4 right-8 text-blue-700/50 font-black text-2xl uppercase tracking-widest z-0 pointer-events-none">Strategic</div>
        <div className="absolute bottom-8 left-8 text-yellow-600/50 font-black text-2xl uppercase tracking-widest z-0 pointer-events-none">Fill Ins</div>
        <div className="absolute bottom-8 right-8 text-red-700/50 font-black text-2xl uppercase tracking-widest z-0 pointer-events-none">Avoid</div>

        <ResponsiveContainer width="100%" height="100%" className="z-10 relative">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis 
              type="number" 
              dataKey="rice_effort" 
              name="Effort" 
              domain={[0, 10]} 
              tick={{ fill: '#9ca3af' }}
              label={{ value: 'Effort', position: 'bottom', fill: '#6b7280', fontWeight: 'bold' }} 
            />
            <YAxis 
              type="number" 
              dataKey="rice_impact" 
              name="Impact" 
              domain={[0, 10]} 
              tick={{ fill: '#9ca3af' }}
              label={{ value: 'Impact', angle: -90, position: 'left', fill: '#6b7280', fontWeight: 'bold' }} 
            />
            <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            
            {/* Crosshairs to divide into 4 quadrants */}
            <ReferenceLine x={5} stroke="#d1d5db" strokeWidth={2} />
            <ReferenceLine y={5} stroke="#d1d5db" strokeWidth={2} />

            <Scatter name="Features" data={features} onClick={(e: any) => onFeatureClick((e?.payload || e) as VisFeature)}>
              {features.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getQuadrantColor(entry.rice_effort, entry.rice_impact)} 
                  className="cursor-pointer hover:opacity-80 transition-opacity drop-shadow-md"
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
