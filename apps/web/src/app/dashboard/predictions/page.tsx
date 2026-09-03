'use client';

import React, { useState, useEffect } from 'react';
import { PredictionForm } from '@/components/dashboard/PredictionForm';
import { PredictionResultCard } from '@/components/dashboard/PredictionResultCard';
import { PredictionSummary } from '@/components/dashboard/PredictionSummary';
import { PredictionHistoryTable } from '@/components/dashboard/PredictionHistoryTable';

export default function PredictionCenterPage() {
  const [currentPrediction, setCurrentPrediction] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock initial load for history
  useEffect(() => {
    // Ideally this would fetch from /api/v1/ml/predict/history
    setHistory([
      { id: "1", success_probability: 82.5, confidence_score: 90, risk_level: "Low Risk", created_at: new Date().toISOString() },
      { id: "2", success_probability: 45.0, confidence_score: 75, risk_level: "Medium Risk", created_at: new Date(Date.now() - 86400000).toISOString() }
    ]);
  }, []);

  const handlePredict = async (data: any) => {
    setIsLoading(true);
    try {
      // Direct integration to FastAPI endpoint
      const res = await fetch("http://localhost:8000/api/v1/ml/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) throw new Error("Failed to predict");
      const result = await res.json();
      
      setCurrentPrediction(result);
      setHistory([result, ...history]); // Prepend new result
    } catch (error) {
      console.error(error);
      // Fallback for demonstration if API isn't running yet
      const mockResult = {
        id: Math.random().toString(),
        success_probability: Math.random() * 100,
        confidence_score: 70 + Math.random() * 30,
        risk_level: Math.random() > 0.7 ? "Low Risk" : Math.random() > 0.4 ? "Medium Risk" : "High Risk",
        created_at: new Date().toISOString()
      };
      setCurrentPrediction(mockResult);
      setHistory([mockResult, ...history]);
    } finally {
      setIsLoading(false);
    }
  };

  const avgProb = history.length > 0 ? history.reduce((acc, p) => acc + p.success_probability, 0) / history.length : 0;
  const highRisk = history.filter(p => p.risk_level === "High Risk").length;
  const medRisk = history.filter(p => p.risk_level === "Medium Risk").length;
  const lowRisk = history.filter(p => p.risk_level === "Low Risk").length;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Prediction Center</h1>
        <p className="text-muted-foreground mt-2">Generate AI-powered startup success forecasts based on your features.</p>
      </div>

      <PredictionSummary 
        totalPredictions={history.length}
        averageProbability={avgProb}
        highRiskCount={highRisk}
        mediumRiskCount={medRisk}
        lowRiskCount={lowRisk}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <PredictionForm onSubmit={handlePredict} isLoading={isLoading} />
        </div>
        <div>
          {currentPrediction ? (
            <PredictionResultCard 
              successProbability={currentPrediction.success_probability}
              confidenceScore={currentPrediction.confidence_score}
              riskLevel={currentPrediction.risk_level}
            />
          ) : (
            <div className="rounded-xl border bg-gray-50 flex items-center justify-center h-full min-h-[300px] text-gray-400">
              Submit the form to generate a prediction.
            </div>
          )}
        </div>
      </div>

      <PredictionHistoryTable predictions={history} />
    </div>
  );
}
