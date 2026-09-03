"use client";

import React from 'react';
import { usePositioning } from '@/hooks/usePositioning';
import { Loader2, Zap, Layers, Target, Shield, Compass } from 'lucide-react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from 'recharts';

export function CompetitivePositioningSection({ projectId }: { projectId: string }) {
  const { data: report, isLoading } = usePositioning(projectId);

  if (isLoading) {
    return (
      <div className="bg-card border rounded-xl p-10 flex justify-center items-center h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-card border rounded-xl p-10 text-center text-muted-foreground">
        No competitive positioning generated yet.
      </div>
    );
  }

  // Format data for Radar Chart
  const radarData = [
    { subject: 'Advantages', A: report.advantages.reduce((acc, curr) => acc + curr.score, 0) / (report.advantages.length || 1), fullMark: 10 },
    { subject: 'Differentiators', A: report.differentiators.reduce((acc, curr) => acc + curr.importance_score, 0) / (report.differentiators.length || 1), fullMark: 10 },
    { subject: 'Market Position', A: report.market_positions.reduce((acc, curr) => acc + curr.confidence_score, 0) / (report.market_positions.length || 1), fullMark: 10 },
    { subject: 'Defensibility', A: report.moats.reduce((acc, curr) => acc + curr.strength_score, 0) / (report.moats.length || 1), fullMark: 10 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Insight Panels */}
      <div className="lg:col-span-2 space-y-6 flex flex-col justify-between">
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg text-primary">Positioning Statement</h3>
          </div>
          <p className="text-xl font-medium leading-relaxed">
            "{report.positioning_statement}"
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">
          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-emerald-500" />
              <h4 className="font-semibold">Top Advantage</h4>
            </div>
            {report.advantages[0] ? (
              <>
                <p className="font-medium mb-1">{report.advantages[0].title}</p>
                <p className="text-sm text-muted-foreground">{report.advantages[0].description}</p>
              </>
            ) : <p className="text-sm text-muted-foreground">None identified</p>}
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-blue-500" />
              <h4 className="font-semibold">Core Differentiator</h4>
            </div>
            {report.differentiators[0] ? (
              <>
                <p className="font-medium mb-1">{report.differentiators[0].title}</p>
                <p className="text-sm text-muted-foreground">{report.differentiators[0].description}</p>
              </>
            ) : <p className="text-sm text-muted-foreground">None identified</p>}
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-purple-500" />
              <h4 className="font-semibold">Market Position</h4>
            </div>
            {report.market_positions[0] ? (
              <>
                <p className="font-medium mb-1">{report.market_positions[0].position_category}</p>
                <p className="text-sm text-muted-foreground">{report.market_positions[0].description}</p>
              </>
            ) : <p className="text-sm text-muted-foreground">None identified</p>}
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-amber-500" />
              <h4 className="font-semibold">Primary Moat</h4>
            </div>
            {report.moats[0] ? (
              <>
                <p className="font-medium mb-1">{report.moats[0].moat_type}</p>
                <p className="text-sm text-muted-foreground">{report.moats[0].description}</p>
              </>
            ) : <p className="text-sm text-muted-foreground">None identified</p>}
          </div>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="bg-card border rounded-xl p-6 shadow-sm flex flex-col justify-center items-center">
        <h3 className="font-semibold text-center mb-2">Positioning Strength</h3>
        <p className="text-xs text-muted-foreground text-center mb-4">Overall competitive vector scores</p>
        <div className="w-full h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'hsl(var(--foreground))', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
              <Radar name="Strategy" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
