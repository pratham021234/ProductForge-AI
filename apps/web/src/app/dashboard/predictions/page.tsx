'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { PredictionForm } from '@/components/dashboard/PredictionForm';
import { PredictionResultCard } from '@/components/dashboard/PredictionResultCard';
import { PredictionSummary } from '@/components/dashboard/PredictionSummary';
import { PredictionHistoryTable } from '@/components/dashboard/PredictionHistoryTable';
import { api, getApiErrorMessage } from '@/lib/api';
import { useWorkspaceStore } from '@/stores/workspace';

export default function PredictionCenterPage() {
  const activeWorkspaceId = useWorkspaceStore((state) => state.activeWorkspaceId);
  const [currentPrediction, setCurrentPrediction] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    if (!activeWorkspaceId) {
      setHistory([]);
      setIsLoadingHistory(false);
      return;
    }
    setIsLoadingHistory(true);
    setError(null);
    try {
      const { data } = await api.get('/ml/predict/history', {
        params: { organization_id: activeWorkspaceId, size: 20 },
      });
      setHistory(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load prediction history.'));
      setHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handlePredict = async (data: any) => {
    setIsLoading(true);
    setError(null);
    try {
      const { data: result } = await api.post('/ml/predict', data, {
        params: activeWorkspaceId ? { organization_id: activeWorkspaceId } : undefined,
      });
      setCurrentPrediction(result);
      setHistory((prev) => [result, ...prev]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Prediction request failed.'));
    } finally {
      setIsLoading(false);
    }
  };

  const avgProb =
    history.length > 0
      ? history.reduce((acc, p) => acc + (p.success_probability || 0), 0) / history.length
      : 0;
  const highRisk = history.filter((p) => p.risk_level === 'High Risk').length;
  const medRisk = history.filter((p) => p.risk_level === 'Medium Risk').length;
  const lowRisk = history.filter((p) => p.risk_level === 'Low Risk').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Prediction Center
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          Generate AI-powered startup success forecasts grounded in backend ML models.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-4 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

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
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center h-full min-h-[300px] text-sm text-slate-500 dark:text-slate-400 p-6 text-center">
              Submit the feature parameters on the left to generate a live ML prediction.
            </div>
          )}
        </div>
      </div>

      {isLoadingHistory ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-sm text-slate-500">
          Loading prediction history...
        </div>
      ) : (
        <PredictionHistoryTable predictions={history} />
      )}
    </div>
  );
}
