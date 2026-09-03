import React from 'react';
import { Target, PieChart, Users, DollarSign, Globe, Smartphone, Lightbulb, ThumbsDown } from 'lucide-react';

export function ICPScorecard({ icp }: { icp?: Record<string, any> }) {
  if (!icp) return null;

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Target className="w-5 h-5 text-indigo-600" /> Ideal Customer Profile (ICP)
      </h3>
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-200">
          
          <div className="p-6 col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-1"><PieChart className="w-4 h-4" /> Industry</p>
              <p className="font-medium text-gray-900">{icp.industry || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-1"><Users className="w-4 h-4" /> Company Size</p>
              <p className="font-medium text-gray-900">{icp.company_size || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-1"><DollarSign className="w-4 h-4" /> Revenue Range</p>
              <p className="font-medium text-gray-900">{icp.revenue_range || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-1"><DollarSign className="w-4 h-4" /> Budget Range</p>
              <p className="font-medium text-gray-900">{icp.budget_range || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-1"><Globe className="w-4 h-4" /> Geography</p>
              <p className="font-medium text-gray-900">{icp.geography || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-1"><Smartphone className="w-4 h-4" /> Tech Maturity</p>
              <p className="font-medium text-gray-900">{icp.technology_maturity || 'N/A'}</p>
            </div>
          </div>
          
          <div className="p-6 bg-gray-50">
            <div className="mb-6">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-3"><Lightbulb className="w-4 h-4 text-amber-500" /> Buying Triggers</p>
              <ul className="space-y-2">
                {icp.buying_triggers?.map((t: string, i: number) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-amber-500 mt-0.5">•</span>
                    <span>{t}</span>
                  </li>
                )) || <span className="text-sm text-gray-500">None specified</span>}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-3"><ThumbsDown className="w-4 h-4 text-red-500" /> Buying Concerns</p>
              <ul className="space-y-2">
                {icp.objections?.map((o: string, i: number) => (
                  <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-red-500 mt-0.5">•</span>
                    <span>{o}</span>
                  </li>
                )) || <span className="text-sm text-gray-500">None specified</span>}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
