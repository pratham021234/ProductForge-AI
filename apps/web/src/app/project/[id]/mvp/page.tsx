'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function MVPPage() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'features' | 'scope' | 'rice' | 'moscow' | 'strategy'>('strategy');

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(`/api/v1/research/pm/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch PM analysis');
        }
        const jsonData = await response.json();
        setData(jsonData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950 text-white">
        <div className="flex flex-col items-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          <p className="mt-4 text-sm font-medium text-gray-400">Loading Product Strategy...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-950 text-white">
        <div className="text-center max-w-md p-8 bg-gray-900 border border-red-500/20 rounded-xl">
          <h2 className="text-xl font-semibold text-red-400 mb-2">Analysis Not Found</h2>
          <p className="text-gray-400 mb-6">{error || 'No MVP data found for this project.'}</p>
          <button 
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-sm font-medium transition-colors"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'strategy', label: 'Product Strategy' },
    { id: 'features', label: 'Feature Inventory' },
    { id: 'scope', label: 'MVP Scope' },
    { id: 'rice', label: 'RICE Prioritization' },
    { id: 'moscow', label: 'MoSCoW Matrix' }
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-xl font-semibold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Product Execution Plan
          </h1>
          <div className="flex space-x-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
                  activeTab === item.id 
                    ? 'bg-indigo-500/10 text-indigo-400' 
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Tab Content: Strategy */}
        {activeTab === 'strategy' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-8 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
              <h2 className="text-2xl font-bold mb-4 tracking-tight">Product Vision</h2>
              <p className="text-gray-300 leading-relaxed text-lg">{data.product_strategy?.vision}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-gray-900 border border-gray-800">
                <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-2 font-semibold">Unique Value Proposition</h3>
                <p className="text-gray-200">{data.product_strategy?.unique_value_proposition}</p>
              </div>
              <div className="p-6 rounded-xl bg-gray-900 border border-gray-800">
                <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-2 font-semibold">Positioning</h3>
                <p className="text-gray-200">{data.product_strategy?.positioning_statement}</p>
              </div>
              <div className="p-6 rounded-xl bg-gray-900 border border-gray-800">
                <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-2 font-semibold">Target Audience</h3>
                <p className="text-gray-200">{data.product_strategy?.target_audience}</p>
              </div>
              <div className="p-6 rounded-xl bg-gray-900 border border-gray-800 flex items-center">
                <div>
                  <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-1 font-semibold">North Star Metric</h3>
                  <p className="text-2xl font-bold text-emerald-400">{data.product_strategy?.north_star_metric}</p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Strategic Recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.recommendations?.map((rec: any, idx: number) => (
                  <div key={idx} className="p-5 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-gray-700 transition-colors">
                    <h4 className="font-medium text-indigo-400 mb-2">{rec.title}</h4>
                    <p className="text-sm text-gray-400 leading-relaxed">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Features */}
        {activeTab === 'features' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold mb-6">Feature Inventory</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.feature_candidates?.map((feature: any, idx: number) => (
                <div key={idx} className="p-5 rounded-xl bg-gray-900 border border-gray-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg text-white">{feature.name}</h3>
                      <span className="px-2.5 py-1 rounded-md bg-gray-800 text-xs font-medium text-gray-300">
                        {feature.implementation_complexity} Complexity
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mb-4">{feature.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-800/50">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">Business Value</span>
                      <p className="text-xs text-gray-300">{feature.business_value}</p>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">User Value</span>
                      <p className="text-xs text-gray-300">{feature.user_value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Scope */}
        {activeTab === 'scope' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold mb-6">MVP Scope (Kanban)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Build Now */}
              <div className="flex flex-col h-full">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                  <h3 className="font-semibold text-emerald-500">Build Now</h3>
                  <span className="ml-auto text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-400">
                    {data.feature_candidates?.filter((f: any) => f.priority.mvp_scope_category === 'Build Now').length}
                  </span>
                </div>
                <div className="flex-1 p-4 rounded-xl bg-gray-900/50 border border-gray-800 space-y-3">
                  {data.feature_candidates?.filter((f: any) => f.priority.mvp_scope_category === 'Build Now').map((f: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-lg bg-gray-800/80 border border-gray-700">
                      <h4 className="font-medium text-sm text-gray-200 mb-1">{f.name}</h4>
                      <p className="text-xs text-gray-400 line-clamp-2">{f.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Build Later */}
              <div className="flex flex-col h-full">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="h-2 w-2 rounded-full bg-amber-500"></div>
                  <h3 className="font-semibold text-amber-500">Build Later</h3>
                  <span className="ml-auto text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-400">
                    {data.feature_candidates?.filter((f: any) => f.priority.mvp_scope_category === 'Build Later').length}
                  </span>
                </div>
                <div className="flex-1 p-4 rounded-xl bg-gray-900/50 border border-gray-800 space-y-3">
                  {data.feature_candidates?.filter((f: any) => f.priority.mvp_scope_category === 'Build Later').map((f: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-lg bg-gray-800/80 border border-gray-700">
                      <h4 className="font-medium text-sm text-gray-200 mb-1">{f.name}</h4>
                      <p className="text-xs text-gray-400 line-clamp-2">{f.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Do Not Build */}
              <div className="flex flex-col h-full">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="h-2 w-2 rounded-full bg-red-500"></div>
                  <h3 className="font-semibold text-red-500">Do Not Build</h3>
                  <span className="ml-auto text-xs bg-gray-800 px-2 py-0.5 rounded-full text-gray-400">
                    {data.feature_candidates?.filter((f: any) => f.priority.mvp_scope_category === 'Do Not Build').length}
                  </span>
                </div>
                <div className="flex-1 p-4 rounded-xl bg-gray-900/50 border border-gray-800 space-y-3">
                  {data.feature_candidates?.filter((f: any) => f.priority.mvp_scope_category === 'Do Not Build').map((f: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-lg bg-gray-800/80 border border-gray-700">
                      <h4 className="font-medium text-sm text-gray-200 mb-1">{f.name}</h4>
                      <p className="text-xs text-gray-400 line-clamp-2">{f.description}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab Content: RICE */}
        {activeTab === 'rice' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold mb-6">RICE Prioritization</h2>
            <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-900 border-b border-gray-800">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-gray-300">Feature</th>
                    <th className="px-6 py-4 font-semibold text-gray-300">Reach</th>
                    <th className="px-6 py-4 font-semibold text-gray-300">Impact</th>
                    <th className="px-6 py-4 font-semibold text-gray-300">Confidence</th>
                    <th className="px-6 py-4 font-semibold text-gray-300">Effort</th>
                    <th className="px-6 py-4 font-semibold text-indigo-400 text-right">RICE Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {data.feature_candidates?.sort((a: any, b: any) => b.priority.rice_score.total_score - a.priority.rice_score.total_score).map((f: any, idx: number) => (
                    <tr key={idx} className="hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-200">{f.name}</td>
                      <td className="px-6 py-4 text-gray-400">{f.priority.rice_score.reach}</td>
                      <td className="px-6 py-4 text-gray-400">{f.priority.rice_score.impact}</td>
                      <td className="px-6 py-4 text-gray-400">{f.priority.rice_score.confidence * 100}%</td>
                      <td className="px-6 py-4 text-gray-400">{f.priority.rice_score.effort}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 font-bold">
                          {f.priority.rice_score.total_score.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: MoSCoW */}
        {activeTab === 'moscow' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold mb-6">MoSCoW Matrix</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {['Must Have', 'Should Have', 'Could Have', 'Won\'t Have'].map((category) => (
                <div key={category} className="p-4 rounded-xl bg-gray-900 border border-gray-800">
                  <h3 className="font-semibold text-lg text-white mb-4 pb-2 border-b border-gray-800">{category}</h3>
                  <div className="space-y-3">
                    {data.feature_candidates?.filter((f: any) => f.priority.moscow_score.category === category).map((f: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-lg bg-gray-800/50">
                        <h4 className="font-medium text-sm text-gray-200 mb-1">{f.name}</h4>
                        <p className="text-xs text-gray-500">{f.priority.moscow_score.reasoning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
