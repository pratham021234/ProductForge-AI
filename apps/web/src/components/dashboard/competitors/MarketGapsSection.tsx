"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Loader2, Zap, AlertTriangle, Lightbulb } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';

export function MarketGapsSection({ projectId }: { projectId: string }) {
  const { searchQuery } = useDashboardStore();
  
  const { data: gapsData, isLoading } = useQuery({
    queryKey: ['market-gaps', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/market-gaps`);
      return data;
    },
    retry: false
  });

  if (isLoading) {
    return (
      <div className="bg-card border rounded-xl p-10 flex justify-center items-center h-[200px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!gapsData || !gapsData.gaps || gapsData.gaps.length === 0) {
    return (
      <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground">
        No market gaps discovered yet.
      </div>
    );
  }

  const filtered = gapsData.gaps.filter((g: any) => 
    g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    g.gap_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filtered.map((gap: any) => {
        let Icon = Lightbulb;
        let color = "text-amber-500 bg-amber-500/10 border-amber-500/20";
        
        if (gap.gap_type === 'Underserved Segment') {
          Icon = Zap;
          color = "text-purple-500 bg-purple-500/10 border-purple-500/20";
        } else if (gap.gap_type === 'Missing Feature') {
          Icon = AlertTriangle;
          color = "text-rose-500 bg-rose-500/10 border-rose-500/20";
        }

        return (
          <div key={gap.id} className="bg-card border rounded-xl p-6 shadow-sm flex flex-col group hover:border-primary/50 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium border ${color}`}>
                <Icon className="w-3 h-3 mr-1.5" />
                {gap.gap_type}
              </span>
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs">
                {gap.opportunity_score}/10
              </div>
            </div>
            <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">{gap.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed flex-grow">{gap.description}</p>
            <div className="mt-4 pt-4 border-t flex justify-between text-xs text-muted-foreground">
              <span>Impact: {gap.impact_score}/10</span>
              <span>Difficulty: {gap.difficulty_score}/10</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
