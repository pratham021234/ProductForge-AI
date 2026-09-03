"use client";

import React from 'react';
import { useCompetitorSWOT, useGenerateSWOT, SWOTItem } from '@/hooks/useSWOT';
import { Loader2, PlusCircle, Zap, ShieldAlert, Target, AlertOctagon, RotateCcw } from 'lucide-react';

interface SWOTGridProps {
  projectId: string;
  competitorId: string;
}

export function SWOTGrid({ projectId, competitorId }: SWOTGridProps) {
  const { data: swot, isLoading, error } = useCompetitorSWOT(projectId, competitorId);
  const generate = useGenerateSWOT(projectId, competitorId);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center border rounded-xl bg-card border-dashed">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 border rounded-xl bg-destructive/5 text-destructive border-destructive/20 text-center space-y-3">
        <AlertOctagon className="w-8 h-8 mx-auto" />
        <h4 className="font-semibold">Error Loading SWOT</h4>
        <p className="text-sm">We couldn't load the SWOT analysis for this competitor.</p>
        <button 
          onClick={() => generate.mutate()} 
          className="inline-flex items-center text-sm font-medium hover:underline mt-2"
          disabled={generate.isPending}
        >
          {generate.isPending ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <RotateCcw className="mr-2 h-3 w-3" />}
          Retry Generation
        </button>
      </div>
    );
  }

  if (!swot) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] border rounded-xl bg-card border-dashed space-y-4">
        <div className="bg-primary/10 p-4 rounded-full">
          <Target className="w-8 h-8 text-primary" />
        </div>
        <div className="text-center space-y-1">
          <h3 className="font-semibold">No SWOT Analysis</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            Generate an AI-driven analysis of this competitor's Strengths, Weaknesses, Opportunities, and Threats.
          </p>
        </div>
        <button 
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 disabled:opacity-50"
          onClick={() => generate.mutate()}
          disabled={generate.isPending}
        >
          {generate.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
          Generate SWOT
        </button>
      </div>
    );
  }

  const getItems = (category: string) => swot.items.filter(i => i.category === category);

  const quadrants = [
    {
      title: "Strengths",
      category: "STRENGTH",
      icon: Zap,
      color: "text-emerald-500",
      bgBorder: "border-emerald-500/20",
      bgHeader: "bg-emerald-500/10",
      items: getItems("STRENGTH")
    },
    {
      title: "Weaknesses",
      category: "WEAKNESS",
      icon: ShieldAlert,
      color: "text-destructive",
      bgBorder: "border-destructive/20",
      bgHeader: "bg-destructive/10",
      items: getItems("WEAKNESS")
    },
    {
      title: "Opportunities",
      category: "OPPORTUNITY",
      icon: Target,
      color: "text-blue-500",
      bgBorder: "border-blue-500/20",
      bgHeader: "bg-blue-500/10",
      items: getItems("OPPORTUNITY")
    },
    {
      title: "Threats",
      category: "THREAT",
      icon: AlertOctagon,
      color: "text-amber-500",
      bgBorder: "border-amber-500/20",
      bgHeader: "bg-amber-500/10",
      items: getItems("THREAT")
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold tracking-tight">SWOT Analysis</h3>
        <button 
          className="inline-flex items-center justify-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
          onClick={() => generate.mutate()}
          disabled={generate.isPending}
          title="Regenerate SWOT Analysis"
        >
          {generate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
          <span className="ml-2">Regenerate</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quadrants.map(quad => {
          const Icon = quad.icon;
          return (
            <div key={quad.category} className={`rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col h-[350px] ${quad.bgBorder}`}>
              <div className={`p-4 border-b flex items-center gap-2 ${quad.bgHeader}`}>
                <Icon className={`w-5 h-5 ${quad.color}`} />
                <h4 className={`font-semibold ${quad.color}`}>{quad.title}</h4>
              </div>
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {quad.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic text-center py-8">No {quad.title.toLowerCase()} identified.</p>
                ) : (
                  quad.items.map(item => (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium leading-tight">{item.title}</span>
                        {item.confidence_score && (
                          <span className="inline-flex items-center justify-center rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground shrink-0">
                            {item.confidence_score}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                      {item.reasoning && (
                        <div className="mt-2 text-[11px] bg-muted/30 p-2 rounded border border-border/50 text-muted-foreground/80">
                          <strong>Reasoning:</strong> {item.reasoning}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
