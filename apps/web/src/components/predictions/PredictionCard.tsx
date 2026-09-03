import { useState, useEffect } from 'react';
import Link from 'next/link';

interface PredictionCardProps {
  projectId: string;
}

export default function PredictionCard({ projectId }: PredictionCardProps) {
  const [prediction, setPrediction] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState<string>('');

  const fetchLatestPrediction = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/v1/ml/predict/history?project_id=${projectId}&size=1`);
      if (res.ok) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          setPrediction(data.items[0]);
        }
      }
    } catch (err) {
      console.error('Failed to fetch prediction', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestPrediction();
  }, [projectId]);

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      
      const steps = ["Preparing Product Data...", "Extracting Features...", "Running Prediction...", "Generating Explanation..."];
      let stepIndex = 0;
      const interval = setInterval(() => {
        setLoadingStep(steps[stepIndex]);
        stepIndex = (stepIndex + 1) % steps.length;
      }, 800);

      const res = await fetch(`/api/v1/ml/integrate/${projectId}`, {
        method: 'POST',
      });
      
      clearInterval(interval);
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Prediction failed');
      }
      
      const data = await res.json();
      setPrediction(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
      setLoadingStep('');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg p-6 border border-gray-200 animate-pulse h-48 flex items-center justify-center">
        <span className="text-gray-400">Loading prediction...</span>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg p-6 border border-gray-200 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Startup Success Prediction</h3>
          {prediction && (
            <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-sm font-medium ${
              prediction.risk_level === 'Low Risk' ? 'bg-green-100 text-green-800' :
              prediction.risk_level === 'Medium Risk' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {prediction.risk_level}
            </span>
          )}
        </div>
        
        {error && (
          <div className="mb-4 bg-red-50 p-3 rounded-md border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {prediction ? (
          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-4xl font-bold text-gray-900">{Math.round(prediction.success_probability)}%</span>
                <span className="text-sm text-gray-500 ml-2">Success Probability</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium text-gray-900">{Math.round(prediction.confidence_score)}%</span>
                <span className="text-xs text-gray-500 block">AI Confidence</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">Based on Idea Validation, Competitors, and Customer Research.</p>
          </div>
        ) : (
          <div className="text-sm text-gray-500 mb-6">
            <p>ProductForge AI can analyze your project's validation, competitor intelligence, and customer research to predict startup success.</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        {!prediction || isGenerating ? (
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-75"
          >
            {isGenerating ? loadingStep || 'Analyzing...' : 'Run Product Analysis'}
          </button>
        ) : (
          <>
            <Link 
              href={`/project/${projectId}/prediction`}
              className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none"
            >
              View Analysis
            </Link>
            <button
              onClick={handleGenerate}
              className="flex-1 flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
            >
              Recalculate
            </button>
          </>
        )}
      </div>
    </div>
  );
}
