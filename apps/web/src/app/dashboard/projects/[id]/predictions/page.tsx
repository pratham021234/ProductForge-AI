'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { api, getApiErrorMessage } from '@/lib/api';
import { useProject } from '@/hooks/useProjects';
import PredictionCard from '@/components/predictions/PredictionCard';
import { PredictionExplanationUI } from '@/components/predictions/PredictionExplanationUI';

export default function ProjectPredictionsPage() {
  const params = useParams();
  const projectId = String(params?.id || '');
  const { data: project } = useProject(projectId);

  const [history, setHistory] = useState<any[]>([]);
  const [explanation, setExplanation] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPredictionDetails = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/ml/predict/history', {
        params: { project_id: projectId, size: 10 },
      });
      const items = Array.isArray(data?.items) ? data.items : [];
      setHistory(items);

      if (items.length > 0 && items[0]?.id) {
        try {
          const expRes = await api.get(`/ml/explanations/${items[0].id}`);
          setExplanation(expRes.data);
        } catch {
          setExplanation(null);
        }
      } else {
        setExplanation(null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load project predictions.'));
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadPredictionDetails();
  }, [loadPredictionDetails]);

  const handleGenerateExplanation = async (predictionId: string) => {
    setIsGeneratingExplanation(true);
    setError(null);
    try {
      const { data } = await api.post('/ml/explanations/generate', {
        prediction_id: predictionId,
      });
      setExplanation(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to generate SHAP explanation.'));
    } finally {
      setIsGeneratingExplanation(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href={`/dashboard/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {project?.name || 'Project'}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          ML Success &amp; Risk Predictions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Run integrated startup risk forecasting and inspect feature-level SHAP explanations.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-900 p-4 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <PredictionCard projectId={projectId} />

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-slate-500 py-6">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          <span>Loading prediction telemetry...</span>
        </div>
      ) : explanation ? (
        <PredictionExplanationUI explanation={explanation} />
      ) : history.length > 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              SHAP Feature Attribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Generate an explanation breakdown for your most recent prediction ({Math.round(history[0].success_probability)}% probability).
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleGenerateExplanation(history[0].id)}
            disabled={isGeneratingExplanation}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 shrink-0"
          >
            {isGeneratingExplanation && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isGeneratingExplanation ? 'Generating...' : 'Generate Explanation'}</span>
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500">
          No predictions recorded yet for this project. Run product analysis above to create a baseline forecast.
        </div>
      )}
    </div>
  );
}
