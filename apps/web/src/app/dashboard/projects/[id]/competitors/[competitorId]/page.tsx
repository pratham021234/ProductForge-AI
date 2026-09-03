"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCompetitorProfile, useRefreshCompetitorResearch } from '@/hooks/useCompetitorResearch';
import { Loader2, AlertCircle, RefreshCcw, ArrowLeft, ExternalLink, Activity, Zap, ShieldAlert, Cpu } from 'lucide-react';
import Link from 'next/link';
import { SWOTGrid } from '@/components/swot/SWOTGrid';

export default function CompetitorProfilePage() {
  const params = useParams();
  const projectId = params.id as string;
  const competitorId = params.competitorId as string;
  
  const { data: competitor, isLoading, error } = useCompetitorProfile(competitorId);
  const refreshResearch = useRefreshCompetitorResearch(competitorId);

  const handleRefresh = async () => {
    try {
      await refreshResearch.mutateAsync();
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/3 bg-muted animate-pulse rounded" />
        <div className="h-48 w-full bg-muted animate-pulse rounded" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-64 bg-muted animate-pulse rounded" />
          <div className="h-64 bg-muted animate-pulse rounded" />
        </div>
      </div>
    );
  }

  if (error || !competitor) {
    return (
      <div className="bg-destructive/15 text-destructive p-4 rounded-md border border-destructive/20 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 mt-0.5" />
        <div>
          <h4 className="font-semibold">Error</h4>
          <p className="text-sm">Failed to load competitor profile. Please try again later.</p>
        </div>
      </div>
    );
  }

  const isRefreshing = refreshResearch.isPending;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
        <Link href={`/dashboard/projects/${projectId}/competitors`} className="flex items-center hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Competitors
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            {competitor.name}
            {competitor.competitor_type && (
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${competitor.competitor_type === 'Direct' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                {competitor.competitor_type}
              </span>
            )}
          </h1>
          <p className="text-muted-foreground mt-1">
            {competitor.category || 'Competitor Profile'}
          </p>
        </div>
        <div className="flex gap-2">
          {competitor.website && (
            <a 
              href={competitor.website} 
              target="_blank" 
              rel="noreferrer" 
              className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
            >
              <ExternalLink className="mr-2 h-4 w-4" /> Visit Website
            </a>
          )}
          <button 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 disabled:opacity-50" 
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
            Refresh Intelligence
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-muted/20">
              <h3 className="font-semibold text-lg flex items-center">
                <Activity className="w-5 h-5 mr-2 text-primary" /> Overview
              </h3>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Description</h4>
                <p className="text-sm leading-relaxed">{competitor.description || 'No description available.'}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Target Market</h4>
                <p className="text-sm leading-relaxed">{competitor.target_market || 'Not identified.'}</p>
              </div>
            </div>
          </div>

          <SWOTGrid projectId={projectId} competitorId={competitorId} />
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
            <div className="p-6 border-b bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <h3 className="font-semibold flex items-center">
                <Cpu className="w-4 h-4 mr-2" /> AI Features
              </h3>
            </div>
            <div className="p-6">
              {competitor.ai_features && competitor.ai_features.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {competitor.ai_features.map(f => (
                    <div key={f.id} className="px-3 py-2 bg-muted/50 rounded-md text-sm border">
                      {f.feature}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No AI features identified.</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
            <div className="p-6 border-b bg-muted/20">
              <h3 className="font-semibold">Integrations</h3>
            </div>
            <div className="p-6">
              {competitor.integrations && competitor.integrations.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {competitor.integrations.map(i => (
                    <span key={i.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-background">
                      {i.integration}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No integrations identified.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
