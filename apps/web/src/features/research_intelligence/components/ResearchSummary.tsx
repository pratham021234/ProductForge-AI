import React from 'react';
import { ResearchInsight } from '../types';
import { Target, AlertCircle, Sparkles, TrendingUp, Cpu, MapPin } from 'lucide-react';

interface SummaryCardProps {
  label: string;
  value?: string;
  icon: React.ElementType;
  colorClass: string;
}

function SummaryCard({ label, value, icon: Icon, colorClass }: SummaryCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-lg ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{label}</h4>
      </div>
      <p className="text-lg font-bold text-gray-900 leading-snug">{value || 'Not available'}</p>
    </div>
  );
}

export function ResearchSummary({ insights }: { insights?: ResearchInsight }) {
  if (!insights) return null;

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-indigo-600" /> Executive Overview
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <SummaryCard 
          label="Primary Buyer" 
          value={insights.primary_buyer} 
          icon={Target} 
          colorClass="bg-blue-50 text-blue-600" 
        />
        <SummaryCard 
          label="Top Pain Point" 
          value={insights.top_pain_point} 
          icon={AlertCircle} 
          colorClass="bg-red-50 text-red-600" 
        />
        <SummaryCard 
          label="Biggest Opportunity" 
          value={insights.biggest_opportunity} 
          icon={TrendingUp} 
          colorClass="bg-emerald-50 text-emerald-600" 
        />
        <SummaryCard 
          label="Primary Goal" 
          value={insights.primary_goal} 
          icon={MapPin} 
          colorClass="bg-amber-50 text-amber-600" 
        />
        <SummaryCard 
          label="Customer Maturity" 
          value={insights.customer_maturity} 
          icon={Cpu} 
          colorClass="bg-purple-50 text-purple-600" 
        />
        <SummaryCard 
          label="Recommended Positioning" 
          value={insights.positioning} 
          icon={Sparkles} 
          colorClass="bg-indigo-50 text-indigo-600" 
        />
      </div>
    </div>
  );
}
