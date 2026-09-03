"use client";

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Loader2, ArrowUpRight, ArrowDownRight, Target, AlertOctagon } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';

export function SWOTIntelligenceSection({ projectId, competitors }: { projectId: string, competitors: any[] }) {
  const { searchQuery } = useDashboardStore();
  const [activeTab, setActiveTab] = useState<string>('all');
  
  const { data: swotData, isLoading } = useQuery({
    queryKey: ['swot', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/swot`);
      return data;
    },
    retry: false
  });

  if (isLoading) {
    return (
      <div className="bg-card border rounded-xl p-10 flex justify-center items-center h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!swotData || !swotData.analyses || swotData.analyses.length === 0) {
    return (
      <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground">
        No SWOT intelligence generated yet.
      </div>
    );
  }

  const filteredAnalyses = swotData.analyses.filter((analysis: any) => {
    const comp = competitors.find(c => c.id === analysis.competitor_id);
    if (!comp) return false;
    
    const matchesSearch = comp.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || activeTab === analysis.competitor_id;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2 hide-scrollbar">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${activeTab === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
        >
          All Competitors
        </button>
        {swotData.analyses.map((analysis: any) => {
          const comp = competitors.find(c => c.id === analysis.competitor_id);
          if (!comp) return null;
          return (
            <button
              key={analysis.competitor_id}
              onClick={() => setActiveTab(analysis.competitor_id)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors whitespace-nowrap ${activeTab === analysis.competitor_id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {comp.name}
            </button>
          );
        })}
      </div>

      {/* SWOT Grids */}
      <div className="grid grid-cols-1 gap-6">
        {filteredAnalyses.map((analysis: any) => {
          const comp = competitors.find(c => c.id === analysis.competitor_id);
          
          return (
            <div key={analysis.id} className="bg-card border rounded-xl overflow-hidden shadow-sm">
              <div className="bg-muted/50 px-6 py-4 border-b">
                <h3 className="font-bold text-lg">{comp?.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">{analysis.overall_summary}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x border-b">
                
                {/* Strengths */}
                <div className="p-6 bg-emerald-500/5">
                  <div className="flex items-center gap-2 mb-4 text-emerald-600 dark:text-emerald-400">
                    <ArrowUpRight className="w-5 h-5" />
                    <h4 className="font-semibold uppercase tracking-wider text-xs">Strengths</h4>
                  </div>
                  <ul className="space-y-3">
                    {analysis.items.filter((i: any) => i.category === 'Strength').map((item: any) => (
                      <li key={item.id} className="text-sm">
                        <span className="font-medium block mb-0.5">{item.title}</span>
                        <span className="text-muted-foreground text-xs leading-relaxed block">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="p-6 bg-rose-500/5">
                  <div className="flex items-center gap-2 mb-4 text-rose-600 dark:text-rose-400">
                    <ArrowDownRight className="w-5 h-5" />
                    <h4 className="font-semibold uppercase tracking-wider text-xs">Weaknesses</h4>
                  </div>
                  <ul className="space-y-3">
                    {analysis.items.filter((i: any) => i.category === 'Weakness').map((item: any) => (
                      <li key={item.id} className="text-sm">
                        <span className="font-medium block mb-0.5">{item.title}</span>
                        <span className="text-muted-foreground text-xs leading-relaxed block">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Opportunities */}
                <div className="p-6 bg-blue-500/5">
                  <div className="flex items-center gap-2 mb-4 text-blue-600 dark:text-blue-400">
                    <Target className="w-5 h-5" />
                    <h4 className="font-semibold uppercase tracking-wider text-xs">Opportunities</h4>
                  </div>
                  <ul className="space-y-3">
                    {analysis.items.filter((i: any) => i.category === 'Opportunity').map((item: any) => (
                      <li key={item.id} className="text-sm">
                        <span className="font-medium block mb-0.5">{item.title}</span>
                        <span className="text-muted-foreground text-xs leading-relaxed block">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Threats */}
                <div className="p-6 bg-amber-500/5">
                  <div className="flex items-center gap-2 mb-4 text-amber-600 dark:text-amber-400">
                    <AlertOctagon className="w-5 h-5" />
                    <h4 className="font-semibold uppercase tracking-wider text-xs">Threats</h4>
                  </div>
                  <ul className="space-y-3">
                    {analysis.items.filter((i: any) => i.category === 'Threat').map((item: any) => (
                      <li key={item.id} className="text-sm">
                        <span className="font-medium block mb-0.5">{item.title}</span>
                        <span className="text-muted-foreground text-xs leading-relaxed block">{item.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
