"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useDashboardStore } from '@/store/useDashboardStore';
import { ExternalLink, ArrowRight, ShieldAlert, Zap, Cpu } from 'lucide-react';

export function CompetitorOverviewSection({ competitors, projectId }: { competitors: any[], projectId: string }) {
  const { searchQuery } = useDashboardStore();
  const [sortField, setSortField] = useState<'name' | 'pricing' | 'market'>('name');
  
  const filtered = competitors.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.category && c.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground border-b">
            <tr>
              <th className="px-6 py-4 font-medium">Company</th>
              <th className="px-6 py-4 font-medium">Target Market</th>
              <th className="px-6 py-4 font-medium max-w-sm">Key Capabilities</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground italic">
                  No competitors found matching your criteria.
                </td>
              </tr>
            ) : (
              filtered.map((comp) => (
                <tr key={comp.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4 align-top">
                    <div className="flex flex-col">
                      <span className="font-semibold text-base">{comp.name}</span>
                      <span className="text-xs text-muted-foreground mt-1">{comp.category}</span>
                      <div className="mt-2 flex gap-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${comp.competitor_type === 'Direct' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                          {comp.competitor_type || 'Indirect'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 align-top text-muted-foreground">
                    {comp.target_market || 'Unspecified'}
                  </td>
                  <td className="px-6 py-4 align-top max-w-sm">
                    <div className="flex flex-wrap gap-1.5">
                      {comp.ai_features?.map((f: any) => (
                        <span key={f.id} className="inline-flex items-center text-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">
                          <Cpu className="w-3 h-3 mr-1" /> {f.feature}
                        </span>
                      ))}
                      {comp.strengths?.slice(0, 2).map((s: any) => (
                        <span key={s.id} className="inline-flex items-center text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                          <Zap className="w-3 h-3 mr-1" /> {s.strength}
                        </span>
                      ))}
                      {comp.weaknesses?.slice(0, 1).map((w: any) => (
                        <span key={w.id} className="inline-flex items-center text-[10px] bg-destructive/10 text-destructive px-2 py-0.5 rounded border border-destructive/20">
                          <ShieldAlert className="w-3 h-3 mr-1" /> {w.weakness}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 align-top text-right">
                    <div className="flex flex-col items-end gap-2">
                      <Link 
                        href={`/dashboard/projects/${projectId}/competitors/${comp.id}`}
                        className="inline-flex items-center justify-center rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-8 px-3 transition-colors shadow-sm"
                      >
                        Deep Dive <ArrowRight className="ml-1.5 h-3 w-3" />
                      </Link>
                      {comp.website && (
                        <a href={comp.website} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs text-muted-foreground hover:text-primary transition-colors">
                          <ExternalLink className="mr-1 h-3 w-3" /> Visit Website
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
