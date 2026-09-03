import React from 'react';

interface PredictionSummaryProps {
  totalPredictions: number;
  averageProbability: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
}

export function PredictionSummary({ 
  totalPredictions, 
  averageProbability,
  highRiskCount,
  mediumRiskCount,
  lowRiskCount
}: PredictionSummaryProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
        <h3 className="tracking-tight text-sm font-medium">Total Predictions</h3>
        <p className="text-2xl font-bold">{totalPredictions}</p>
      </div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
        <h3 className="tracking-tight text-sm font-medium">Avg Success Probability</h3>
        <p className="text-2xl font-bold">{averageProbability.toFixed(1)}%</p>
      </div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
        <h3 className="tracking-tight text-sm font-medium">High Risk Startups</h3>
        <p className="text-2xl font-bold text-red-500">{highRiskCount}</p>
      </div>
      <div className="rounded-xl border bg-card text-card-foreground shadow p-6">
        <h3 className="tracking-tight text-sm font-medium">Low Risk Startups</h3>
        <p className="text-2xl font-bold text-green-500">{lowRiskCount}</p>
      </div>
    </div>
  );
}
