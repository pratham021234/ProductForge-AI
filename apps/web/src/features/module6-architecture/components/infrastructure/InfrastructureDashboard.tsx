import React from 'react';
import { ArchitectureInfrastructure } from '../../types';
import { ArrowRight, CheckCircle2, Cloud, DollarSign, Gauge, Shield, Zap } from 'lucide-react';

interface Props {
  profiles: ArchitectureInfrastructure[];
  onSelectProfile: (profile: ArchitectureInfrastructure) => void;
}

export function InfrastructureDashboard({ profiles, onSelectProfile }: Props) {
    
  const getProfile = (name: string) => profiles.find(p => p.profile.toLowerCase() === name);
  
  const small = getProfile('small');
  const growth = getProfile('growth');
  const enterprise = getProfile('enterprise');

  // Hardcoded comparison metrics for visual dashboard structure 
  // (In a fuller implementation, these could be derived dynamically from the fit_score or AI response)
  const comparisonMatrix = [
      { category: 'Cost', small: 'Low', growth: 'Medium', enterprise: 'High', icon: <DollarSign className="w-4 h-4 text-green-500" /> },
      { category: 'Scalability', small: 'Medium', growth: 'High', enterprise: 'Very High', icon: <Gauge className="w-4 h-4 text-blue-500" /> },
      { category: 'Complexity', small: 'Low', growth: 'Medium', enterprise: 'High', icon: <Zap className="w-4 h-4 text-amber-500" /> },
      { category: 'Security', small: 'Good', growth: 'Strong', enterprise: 'Enterprise', icon: <Shield className="w-4 h-4 text-indigo-500" /> },
      { category: 'Availability', small: 'Standard', growth: 'High', enterprise: 'Very High', icon: <CheckCircle2 className="w-4 h-4 text-teal-500" /> },
  ];

  const getProfileCard = (p: ArchitectureInfrastructure | undefined, title: string, colorClass: string) => {
      if (!p) return null;
      return (
          <div className="flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className={`p-4 border-b border-gray-100 ${colorClass}`}>
                  <h3 className="text-lg font-bold text-gray-900 capitalize">{title}</h3>
                  <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Fit Score</span>
                      <span className="text-sm font-bold text-indigo-600 bg-white px-2 py-0.5 rounded-full shadow-sm">{p.fit_score}/100</span>
                  </div>
              </div>
              <div className="p-5 flex-1">
                  <div className="mb-4">
                      <span className="text-xs text-gray-500 block mb-1">Estimated Monthly Cost</span>
                      <span className="text-xl font-black text-gray-900">${p.estimated_monthly_min} <span className="text-gray-400 font-normal">to</span> ${p.estimated_monthly_max}</span>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                      {p.recommendation_data.services?.slice(0, 4).map((s, i) => (
                          <div key={i} className="flex flex-col">
                              <span className="text-[10px] uppercase font-bold text-gray-400">{s.category}</span>
                              <span className="text-sm font-medium text-gray-900 truncate">{
                                  p.user_overrides?.[s.category]?.service || s.service
                              }</span>
                          </div>
                      ))}
                      {p.recommendation_data.services?.length > 4 && (
                          <div className="text-xs text-indigo-600 font-medium pt-2">
                              + {p.recommendation_data.services.length - 4} more services
                          </div>
                      )}
                  </div>
              </div>
              <div className="p-4 border-t border-gray-100 mt-auto">
                  <button 
                      onClick={() => onSelectProfile(p)}
                      className="w-full flex items-center justify-center gap-2 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-bold rounded-lg transition-colors"
                  >
                      Inspect Profile <ArrowRight className="w-4 h-4" />
                  </button>
              </div>
          </div>
      );
  };

  return (
    <div className="p-8">
        <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Recommended Deployment Strategies</h3>
            <p className="text-gray-500 max-w-3xl">
                Infrastructure scales significantly impact your burn rate and operational complexity. Review the three tailored profiles below to choose a strategy that matches your current funding, team size, and immediate traffic expectations.
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {getProfileCard(small, "Small Startup", "bg-emerald-50/50")}
            {getProfileCard(growth, "Growth Startup", "bg-blue-50/50 relative ring-2 ring-indigo-500 ring-offset-2")}
            {getProfileCard(enterprise, "Enterprise", "bg-purple-50/50")}
        </div>

        <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Gauge className="w-5 h-5 text-gray-400" /> Capabilities Comparison
            </h3>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-500 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Small Startup</th>
                            <th className="px-6 py-4">Growth Startup</th>
                            <th className="px-6 py-4">Enterprise</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {comparisonMatrix.map((row, i) => (
                            <tr key={i} className="hover:bg-gray-50/50">
                                <td className="px-6 py-4 font-bold text-gray-900 flex items-center gap-2">
                                    {row.icon} {row.category}
                                </td>
                                <td className="px-6 py-4 text-gray-600 font-medium">{row.small}</td>
                                <td className="px-6 py-4 text-gray-900 font-bold bg-indigo-50/30">{row.growth}</td>
                                <td className="px-6 py-4 text-gray-600 font-medium">{row.enterprise}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">
                * Cost estimates are approximate and depend heavily on actual traffic, compute usage, and region.
            </p>
        </div>
    </div>
  );
}
