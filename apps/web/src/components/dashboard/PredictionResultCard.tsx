import React from 'react';

interface PredictionResultCardProps {
  successProbability: number;
  confidenceScore: number;
  riskLevel: string;
}

export function PredictionResultCard({ 
  successProbability, 
  confidenceScore, 
  riskLevel 
}: PredictionResultCardProps) {
  
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'High Risk': return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium Risk': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low Risk': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow w-full">
      <div className="p-6 pb-2">
        <h2 className="text-2xl font-semibold leading-none tracking-tight">Prediction Result</h2>
        <p className="text-sm text-muted-foreground mt-2">AI-generated startup success forecast</p>
      </div>
      <div className="p-6 flex flex-col items-center justify-center space-y-6">
        <div className="relative flex items-center justify-center w-48 h-48 rounded-full border-8 border-gray-100 shadow-inner">
          <div className="text-center">
            <span className="text-5xl font-extrabold">{successProbability.toFixed(0)}%</span>
            <p className="text-sm text-muted-foreground mt-1">Probability</p>
          </div>
        </div>
        
        <div className="flex w-full justify-between items-center bg-gray-50 p-4 rounded-lg border">
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Confidence</p>
            <p className="text-lg font-semibold">{confidenceScore.toFixed(0)}%</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Risk Level</p>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${getRiskColor(riskLevel)}`}>
              {riskLevel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
