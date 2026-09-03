"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Loader2, Check, X, Minus } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';

export function FeatureMatrixSection({ projectId }: { projectId: string }) {
  const { searchQuery } = useDashboardStore();
  
  const { data: matrix, isLoading } = useQuery({
    queryKey: ['feature-matrix', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/feature-matrix`);
      return data;
    },
    retry: false
  });

  if (isLoading) {
    return (
      <div className="bg-card border rounded-xl p-10 flex justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!matrix || !matrix.features || matrix.features.length === 0) {
    return (
      <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground">
        No feature matrix generated yet.
      </div>
    );
  }

  const filteredFeatures = matrix.features.filter((f: any) => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground border-b sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 font-medium sticky left-0 bg-muted/95 backdrop-blur z-20 min-w-[250px]">Feature Category</th>
              <th className="px-6 py-4 font-bold text-primary min-w-[150px] text-center border-l bg-primary/5">Your Product</th>
              {matrix.competitors.map((c: any) => (
                <th key={c.id} className="px-6 py-4 font-medium min-w-[150px] text-center border-l">{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredFeatures.map((feature: any) => {
              const productMap = matrix.product_mappings.find((m: any) => m.feature_id === feature.id);
              
              return (
                <tr key={feature.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4 sticky left-0 bg-card group-hover:bg-muted/30 transition-colors z-10 border-r border-transparent">
                    <div className="font-medium text-foreground">{feature.name}</div>
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-1" title={feature.description}>{feature.description}</div>
                  </td>
                  
                  <td className="px-6 py-4 border-l bg-primary/5 text-center">
                    <div className="flex flex-col items-center justify-center">
                      {productMap?.status === 'Planned' && <Check className="w-5 h-5 text-emerald-500" />}
                      {productMap?.status === 'Considering' && <Minus className="w-5 h-5 text-amber-500" />}
                      {productMap?.status === 'Not Planned' && <X className="w-5 h-5 text-destructive/50" />}
                      <span className="text-[10px] uppercase font-medium tracking-wider mt-1 text-muted-foreground">
                        {productMap?.status || 'Unknown'}
                      </span>
                    </div>
                  </td>

                  {matrix.competitors.map((c: any) => {
                    const compMap = matrix.competitor_mappings.find((m: any) => m.feature_id === feature.id && m.competitor_id === c.id);
                    return (
                      <td key={c.id} className="px-6 py-4 border-l text-center">
                        <div className="flex flex-col items-center justify-center">
                          {compMap?.status === 'Available' && <Check className="w-5 h-5 text-blue-500" />}
                          {compMap?.status === 'Partial' && <Minus className="w-5 h-5 text-amber-500" />}
                          {compMap?.status === 'Missing' && <X className="w-5 h-5 text-destructive" />}
                          {compMap?.status === 'Unknown' && <span className="text-xl text-muted-foreground/30">?</span>}
                          <span className="text-[10px] uppercase font-medium tracking-wider mt-1 text-muted-foreground">
                            {compMap?.status || 'Unknown'}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
