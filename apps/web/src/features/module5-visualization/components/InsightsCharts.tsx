import React from 'react';
import { VisFeature } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export function InsightsCharts({ features }: { features: VisFeature[] }) {
  // Data for MoSCoW Pie Chart
  const moscowCounts = features.reduce((acc, f) => {
    acc[f.moscow_category] = (acc[f.moscow_category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(moscowCounts).map(key => ({
    name: key,
    value: moscowCounts[key]
  }));

  const COLORS = {
    'Must Have': '#10b981', // emerald
    'Should Have': '#3b82f6', // blue
    'Could Have': '#eab308', // yellow
    'Won\'t Have': '#ef4444' // red
  };

  // Data for Effort Bar Chart
  const effortData = [
    { name: 'Low (1-3)', count: features.filter(f => f.rice_effort <= 3).length },
    { name: 'Med (4-6)', count: features.filter(f => f.rice_effort > 3 && f.rice_effort <= 6).length },
    { name: 'High (7-10)', count: features.filter(f => f.rice_effort > 6).length },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* MoSCoW Distribution */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Priority Distribution</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || '#9ca3af'} />
                ))}
              </Pie>
              <RechartsTooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          {Object.entries(COLORS).map(([name, color]) => (
            <div key={name} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs text-gray-600 font-medium">{name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Effort Distribution */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-6">Development Effort Load</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={effortData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <RechartsTooltip 
                cursor={{ fill: '#f3f4f6' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
