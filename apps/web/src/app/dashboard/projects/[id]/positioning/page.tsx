"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { usePositioning, useGeneratePositioning } from '@/hooks/usePositioning';
import { Loader2, PlusCircle, AlertCircle, Compass, Zap, Shield, Target, TrendingUp, HelpCircle, Layers } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell
} from 'recharts';

export default function PositioningPage() {
  const params = useParams();
  const projectId = params.id as string;
  
  const { data: report, isLoading, error } = usePositioning(projectId);
  const generate = useGeneratePositioning(projectId);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-1/3 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-48 w-full bg-muted animate-pulse rounded" />
          <div className="h-48 w-full bg-muted animate-pulse rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-destructive/15 text-destructive p-4 rounded-md border border-destructive/20 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 mt-0.5" />
        <div>
          <h4 className="font-semibold">Error</h4>
          <p className="text-sm">Failed to load positioning report. Please try again later.</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] border rounded-xl bg-card border-dashed space-y-4 animate-in fade-in duration-500">
        <div className="bg-primary/10 p-6 rounded-full">
          <Compass className="w-12 h-12 text-primary" />
        </div>
        <div className="text-center space-y-2 max-w-md">
          <h2 className="text-2xl font-bold tracking-tight">Competitive Positioning</h2>
          <p className="text-muted-foreground">
            Generate an executive-level positioning strategy. We will analyze all competitors, features, and pricing to determine your strongest market entry angles.
          </p>
        </div>
        <button 
          className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 disabled:opacity-50 mt-4"
          onClick={() => generate.mutate()}
          disabled={generate.isPending}
        >
          {generate.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
          {generate.isPending ? "Generating Strategy..." : "Generate Strategy"}
        </button>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover text-popover-foreground border shadow-sm p-3 rounded-lg text-sm max-w-xs">
          <p className="font-semibold mb-1">{label}</p>
          <p className="text-muted-foreground">{payload[0].payload.description}</p>
          <div className="mt-2 font-medium">Score: {payload[0].value}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Compass className="w-8 h-8 text-primary" />
            Competitive Positioning
          </h1>
          <p className="text-muted-foreground mt-1">
            Strategic market analysis and go-to-market positioning.
          </p>
        </div>
        <button 
          className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 disabled:opacity-50"
          onClick={() => generate.mutate()}
          disabled={generate.isPending}
        >
          {generate.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <HelpCircle className="mr-2 h-4 w-4" />}
          Regenerate Strategy
        </button>
      </div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Positioning Statement</h3>
            <p className="text-xl font-medium leading-relaxed">
              "{report.positioning_statement}"
            </p>
          </div>
          
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Unique Value Proposition</h3>
            <p className="text-lg leading-relaxed">
              {report.unique_value_proposition}
            </p>
          </div>
        </div>

        <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Executive Summary</h3>
          <p className="text-sm text-muted-foreground leading-relaxed flex-1">
            {report.executive_summary}
          </p>
        </div>
      </div>

      {/* Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Advantages */}
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-emerald-500" />
            <h3 className="font-semibold text-lg">Competitive Advantages</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.advantages} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 10]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis dataKey="title" type="category" width={120} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))'}} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {report.advantages.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="hsl(var(--primary))" opacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Differentiators */}
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-lg">Core Differentiators</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.differentiators} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 10]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis dataKey="title" type="category" width={120} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))'}} />
                <Bar dataKey="importance_score" radius={[0, 4, 4, 0]}>
                  {report.differentiators.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#3b82f6" opacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Market Positions */}
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" />
            <h3 className="font-semibold text-lg">Market Position</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.market_positions} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 10]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis dataKey="position_category" type="category" width={120} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))'}} />
                <Bar dataKey="confidence_score" radius={[0, 4, 4, 0]}>
                  {report.market_positions.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#a855f7" opacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competitive Moats */}
        <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold text-lg">Defensibility Moats</h3>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.moats} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[0, 10]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis dataKey="moat_type" type="category" width={120} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <RechartsTooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))'}} />
                <Bar dataKey="strength_score" radius={[0, 4, 4, 0]}>
                  {report.moats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#f59e0b" opacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strategic Recommendations */}
      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">Strategic Recommendations</h3>
        </div>
        <div className="bg-muted/30 p-6 rounded-lg text-sm leading-relaxed whitespace-pre-wrap">
          {report.strategic_recommendations}
        </div>
      </div>
    </div>
  );
}
