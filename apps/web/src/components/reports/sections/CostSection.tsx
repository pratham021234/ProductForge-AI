'use client';

import React from 'react';
import EmptyState from '../EmptyState';
import SectionContainer from '../SectionContainer';
import { Scorecard, ScorecardGrid } from '../Scorecard';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface CostSectionProps {
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
}

export default function CostSection({ sectionData, onRegenerate, isGenerating }: CostSectionProps) {
  if (!sectionData || sectionData.status !== 'available' || !sectionData.data) {
    return (
      <div id="costs" className="scroll-mt-24 pt-8 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Cost & Resource Estimation</h2>
        <EmptyState 
          title="Cost Data Unavailable"
          description="Run the Cost Estimation Engine to generate this section."
        />
      </div>
    );
  }

  const { data } = sectionData;
  const { development_costs = {}, monthly_operating_costs = {}, resources = {} } = data;

  const formatCurrency = (val: number | undefined | null) => {
    if (val === undefined || val === null) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };

  const chartData = [
    { name: 'Infrastructure', cost: monthly_operating_costs.infrastructure || 0 },
    { name: 'AI Services', cost: monthly_operating_costs.ai_services || 0 },
    { name: 'SaaS Tools', cost: monthly_operating_costs.saas_tools || 0 },
    { name: 'Miscellaneous', cost: monthly_operating_costs.miscellaneous || 0 },
  ].filter(item => item.cost > 0);

  return (
    <SectionContainer
      id="costs"
      title="Cost Estimation"
      sectionKey="cost_estimation"
      sectionData={sectionData}
      onRegenerate={onRegenerate}
      isGenerating={isGenerating}
    >

      <ScorecardGrid>
        <Scorecard 
          label="Est. Development Cost" 
          value={formatCurrency(development_costs.total_estimated_cost)} 
          color="indigo"
          description={`Based on ${resources.team_size || 0} team members over ${development_costs.estimated_duration_weeks || 0} weeks.`}
        />
        <Scorecard 
          label="Monthly Operating Cost" 
          value={formatCurrency(monthly_operating_costs.total_monthly)} 
          color="gray"
          description="Infrastructure, APIs, and SaaS overhead."
        />
        <Scorecard 
          label="Timeline to MVP" 
          value={development_costs.estimated_duration_weeks || 0} 
          unit="weeks"
          color="green"
        />
      </ScorecardGrid>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* RESOURCE BREAKDOWN */}
        <div className="bg-white rounded-xl border p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-6">Required Team Resources</h3>
          <div className="space-y-4">
            {resources.roles?.map((role: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div>
                  <span className="font-semibold text-gray-900 block">{role.title}</span>
                  <span className="text-xs text-gray-500">{role.responsibility}</span>
                </div>
                <div className="text-right">
                  <span className="block text-sm font-bold text-indigo-600">{role.allocation}</span>
                </div>
              </div>
            ))}
            {(!resources.roles || resources.roles.length === 0) && (
              <p className="text-sm text-gray-500">No specific roles defined.</p>
            )}
          </div>
        </div>

        {/* OPEX CHART */}
        <div className="bg-white rounded-xl border p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500 mb-6 text-center">Monthly Operating Breakdown</h3>
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickFormatter={(val) => `$${val}`} />
                  <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
                  <Tooltip formatter={(value: any) => formatCurrency(Number(value || 0))} />
                  <Bar dataKey="cost" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">No recurring costs calculated.</div>
            )}
          </div>
        </div>
      </div>

    </SectionContainer>
  );
}
