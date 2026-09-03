import React from 'react';

export interface ScorecardProps {
  label: string;
  value: string | number;
  unit?: string;
  description?: string;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    value: string;
  };
  color?: 'indigo' | 'green' | 'red' | 'gray' | 'orange';
}

export function Scorecard({ label, value, unit, description, trend, color = 'indigo' }: ScorecardProps) {
  const colorStyles = {
    indigo: 'text-indigo-600',
    green: 'text-green-600',
    red: 'text-red-600',
    gray: 'text-gray-900',
    orange: 'text-orange-600'
  };

  return (
    <div className="bg-white rounded-xl border p-5 shadow-sm hover:shadow-md transition">
      <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">{label}</h4>
      <div className="flex items-baseline gap-1 mb-2">
        <span className={`text-3xl font-black ${colorStyles[color]}`}>
          {value !== undefined && value !== null ? value : '-'}
        </span>
        {unit && <span className="text-lg font-bold text-gray-400">{unit}</span>}
      </div>
      
      {trend && (
        <div className={`text-sm font-medium mb-2 ${
          trend.direction === 'up' ? 'text-green-600' : trend.direction === 'down' ? 'text-red-600' : 'text-gray-500'
        }`}>
          {trend.direction === 'up' ? '↑' : trend.direction === 'down' ? '↓' : '→'} {trend.value}
        </div>
      )}
      
      {description && (
        <p className="text-sm text-gray-500 leading-relaxed mt-2">{description}</p>
      )}
    </div>
  );
}

export function ScorecardGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {children}
    </div>
  );
}
