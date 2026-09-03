"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useICP, useGenerateICP, useICPHistory, useICPByVersion } from "@/hooks/useICP";
import {
  Target, AlertCircle, Loader2, Sparkles, RefreshCw, ArrowLeft, Building2,
  Users, MapPin, Wallet, Briefcase, Activity, CheckCircle2, XCircle, LayoutDashboard
} from "lucide-react";

export default function ICPPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { data: icp, isLoading, error } = useICP(projectId);
  const { data: history } = useICPHistory(projectId);
  const generateICP = useGenerateICP(projectId);
  const [generationStep, setGenerationStep] = useState(0);

  useEffect(() => {
    if (!generateICP.isPending) { setGenerationStep(0); return; }
    const iv = setInterval(() => setGenerationStep(s => s + 1), 2000);
    return () => clearInterval(iv);
  }, [generateICP.isPending]);

  const GENERATION_STEPS = [
    "Analyzing project requirements...",
    "Evaluating market segments...",
    "Identifying ideal buyers...",
    "Determining budget constraints...",
    "Structuring the ideal customer profile..."
  ];

  if (isLoading) return (
    <div className="space-y-6">
      <div className="h-10 w-1/3 bg-muted animate-pulse rounded" />
      <div className="h-48 bg-muted animate-pulse rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{[1,2,3,4].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />)}</div>
    </div>
  );

  if (error) return (
    <div className="bg-destructive/15 text-destructive p-4 rounded-md border border-destructive/20 flex items-start gap-3">
      <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
      <div><h4 className="font-semibold">Error</h4><p className="text-sm">Failed to load Ideal Customer Profile.</p></div>
    </div>
  );

  if (!icp && !generateICP.isPending) return (
    <div className="flex flex-col items-center justify-center min-h-[520px] border rounded-xl bg-card border-dashed space-y-5 animate-in fade-in duration-500">
      <div className="bg-primary/10 p-6 rounded-full"><Target className="w-12 h-12 text-primary" /></div>
      <div className="text-center space-y-2 max-w-md px-4">
        <h2 className="text-2xl font-bold tracking-tight">Ideal Customer Profile</h2>
        <p className="text-muted-foreground">Discover the most valuable, highest-intent customer segment that your startup should target first.</p>
      </div>
      <button onClick={() => generateICP.mutate()} disabled={generateICP.isPending} className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8">
        <Sparkles className="mr-2 h-4 w-4" /> Generate ICP
      </button>
    </div>
  );

  if (generateICP.isPending) return (
    <div className="flex flex-col items-center justify-center py-32 space-y-6">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-primary" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-lg font-semibold">Generating Ideal Customer Profile</p>
        <p className="text-muted-foreground text-sm animate-pulse">{GENERATION_STEPS[generationStep % GENERATION_STEPS.length]}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href={`/dashboard/projects/${projectId}/research`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="w-4 h-4" /> Back to Research</Link>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2"><Target className="w-8 h-8 text-primary"/> Ideal Customer Profile</h1>
          <p className="text-muted-foreground mt-1 text-sm">Version {icp?.version} • {new Date(icp?.created_at!).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => generateICP.mutate()} disabled={generateICP.isPending} className="inline-flex items-center gap-2 rounded-md text-sm font-medium bg-muted text-foreground hover:bg-muted/80 h-9 px-4 transition-colors">
            <RefreshCw className="w-4 h-4" /> Regenerate
          </button>
        </div>
      </div>

      {/* Executive Summary & Positioning */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2"><LayoutDashboard className="w-4 h-4"/> Executive Summary</h2>
          <p className="text-foreground leading-relaxed text-lg">{icp?.executive_summary}</p>
        </div>
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-primary mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4"/> Product Positioning</h2>
          <p className="text-foreground/90 leading-relaxed font-medium">{icp?.positioning}</p>
        </div>
      </div>

      {/* ICP Snapshot */}
      <div>
        <h2 className="text-xl font-bold mb-4">ICP Snapshot</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1 shadow-sm">
            <Building2 className="w-5 h-5 text-muted-foreground mb-1"/>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Industry</span>
            <span className="font-semibold text-sm">{icp?.industry}</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1 shadow-sm">
            <Users className="w-5 h-5 text-muted-foreground mb-1"/>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Segment</span>
            <span className="font-semibold text-sm">{icp?.customer_segment}</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1 shadow-sm">
            <Briefcase className="w-5 h-5 text-muted-foreground mb-1"/>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Company Size</span>
            <span className="font-semibold text-sm">{icp?.company_size}</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1 shadow-sm">
            <Wallet className="w-5 h-5 text-muted-foreground mb-1"/>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Revenue</span>
            <span className="font-semibold text-sm">{icp?.revenue_range}</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1 shadow-sm">
            <MapPin className="w-5 h-5 text-muted-foreground mb-1"/>
            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Geography</span>
            <span className="font-semibold text-sm">{icp?.geography}</span>
          </div>
        </div>
      </div>

      {/* Buyer Profile */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Buyer Types</h3>
          <ul className="space-y-2">
            {icp?.buyer_type?.map((type, i) => (
              <li key={i} className="flex items-center gap-2 text-sm font-medium"><CheckCircle2 className="w-4 h-4 text-primary shrink-0"/> {type}</li>
            ))}
          </ul>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col justify-center">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Technology Maturity</h3>
          <div className="flex items-center gap-3">
            <Activity className={`w-8 h-8 ${icp?.technology_maturity?.toLowerCase() === 'high' ? 'text-emerald-500' : icp?.technology_maturity?.toLowerCase() === 'medium' ? 'text-amber-500' : 'text-rose-500'}`} />
            <span className="text-2xl font-bold">{icp?.technology_maturity}</span>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col justify-center">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Adoption Score</h3>
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex items-center justify-center rounded-full border-4 border-primary/20">
              <span className="text-lg font-bold text-primary">{icp?.digital_adoption_score}</span>
            </div>
            <span className="text-sm text-muted-foreground font-medium">Out of 100</span>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-rose-500 flex items-center gap-2"><XCircle className="w-4 h-4"/> Primary Pain Points</h3>
          <ul className="space-y-3">
            {icp?.pain_points?.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 text-sm"><div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"/> <span className="text-foreground/80">{pt}</span></li>
            ))}
          </ul>
        </div>
        
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-500 flex items-center gap-2"><Target className="w-4 h-4"/> Primary Goals</h3>
          <ul className="space-y-3">
            {icp?.goals?.map((goal, i) => (
              <li key={i} className="flex items-start gap-2 text-sm"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"/> <span className="text-foreground/80">{goal}</span></li>
            ))}
          </ul>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-500 flex items-center gap-2"><Sparkles className="w-4 h-4"/> Buying Triggers</h3>
          <ul className="space-y-3">
            {icp?.buying_triggers?.map((trigger, i) => (
              <li key={i} className="flex items-start gap-2 text-sm"><div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"/> <span className="text-foreground/80">{trigger}</span></li>
            ))}
          </ul>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2"><AlertCircle className="w-4 h-4"/> Purchasing Objections</h3>
          <ul className="space-y-3">
            {icp?.objections?.map((obj, i) => (
              <li key={i} className="flex items-start gap-2 text-sm"><div className="w-1.5 h-1.5 rounded-full bg-muted-foreground mt-1.5 shrink-0"/> <span className="text-foreground/80">{obj}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
