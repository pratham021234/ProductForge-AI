import React, { useState } from 'react';
import { Activity, Loader2, Play, AlertCircle, ShieldCheck } from 'lucide-react';
import { useArchitectureReviews, useGenerateArchitectureReview } from '../../api';
import { ReviewDashboard } from './ReviewDashboard';
import { ArchitectureReview } from '../../types';

interface Props {
  projectId: string;
  architectureId: string;
}

export function ArchitectureReviewCard({ projectId, architectureId }: Props) {
  const { data, isLoading, mutate } = useArchitectureReviews(projectId, architectureId);
  const { trigger: generateReview, isMutating } = useGenerateArchitectureReview(projectId, architectureId);
  
  const [error, setError] = useState('');
  const [selectedReview, setSelectedReview] = useState<ArchitectureReview | null>(null);
  
  const reviews = data?.data || [];
  const latestReview = reviews[0];

  const handleGenerate = async () => {
    setError('');
    try {
      await generateReview();
      mutate();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Architecture review failed.');
    }
  };

  if (isLoading) {
    return <div className="animate-pulse h-96 bg-gray-100 rounded-xl"></div>;
  }

  if (isMutating) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mb-4" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">Auditing Architecture...</h3>
        <p className="text-sm text-gray-500 max-w-md">
          Running deterministic rule checks and AI-driven analysis across Security, Scalability, Reliability, Performance, and AI Safety vectors.
        </p>
      </div>
    );
  }

  // Active Detailed View
  if (selectedReview) {
    return (
      <ReviewDashboard 
        review={selectedReview} 
        onBack={() => setSelectedReview(null)}
        history={reviews}
        onSelectHistory={(r) => setSelectedReview(r)}
      />
    );
  }

  // No Data - Initial State
  if (!latestReview) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Scalability & Security Review</h2>
        </div>
        <p className="text-gray-500 mb-6 max-w-2xl">
          Run a comprehensive, production-grade audit on your generated architecture. Our engine evaluates security risks, API vulnerabilities, DB scaling bottlenecks, missing infrastructure, and AI Safety constraints.
        </p>

        {error && <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-lg text-sm font-medium flex items-center gap-2"><AlertCircle className="w-4 h-4"/> {error}</div>}

        <button 
          onClick={handleGenerate}
          className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <Play className="w-4 h-4 fill-current" />
          Run Architecture Review
        </button>
      </div>
    );
  }

  // Dashboard Overview Mode
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm relative overflow-hidden">
      
      <div className="flex items-center justify-between mb-8 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Architecture Health</h2>
            <p className="text-sm text-gray-500">
              Latest review on {new Date(latestReview.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
            {error && <span className="text-xs text-red-600 font-bold">{error}</span>}
            <button 
                onClick={() => setSelectedReview(latestReview)}
                className="px-4 py-2 bg-gray-50 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
            >
                View Detailed Report
            </button>
            <button 
                onClick={handleGenerate}
                className="flex items-center gap-2 px-4 py-2 bg-white text-emerald-700 border border-emerald-200 text-sm font-bold rounded-lg hover:bg-emerald-50 transition-colors"
            >
                <Activity className="w-4 h-4" /> Run New Review
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
        <div className="col-span-1 border-r border-gray-100 pr-6 flex flex-col justify-center">
            <div className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Overall Score</div>
            <div className="flex items-baseline gap-2">
                <span className={`text-6xl font-black ${
                    latestReview.overall_score >= 80 ? 'text-emerald-500' :
                    latestReview.overall_score >= 60 ? 'text-amber-500' : 'text-red-500'
                }`}>
                    {latestReview.overall_score}
                </span>
                <span className="text-2xl font-bold text-gray-300">/100</span>
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold bg-gray-50 px-2 py-1 rounded text-gray-500 w-max border border-gray-200">
                Confidence: <span className="text-gray-900 capitalize">{latestReview.confidence}</span>
            </div>
        </div>

        <div className="col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
            <ScoreIndicator label="Security" score={latestReview.security_score} />
            <ScoreIndicator label="Scalability" score={latestReview.scalability_score} />
            <ScoreIndicator label="Reliability" score={latestReview.reliability_score} />
            <ScoreIndicator label="Performance" score={latestReview.performance_score} />
            <ScoreIndicator label="Infrastructure" score={latestReview.infrastructure_score} />
            <ScoreIndicator label="AI Safety" score={latestReview.ai_safety_score} />
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-emerald-50 rounded-full blur-3xl opacity-50 z-0"></div>
    </div>
  );
}

function ScoreIndicator({ label, score }: { label: string, score: number }) {
    
    let color = 'bg-red-500';
    let text = 'text-red-700';
    let bg = 'bg-red-50';
    
    if (score >= 80) {
        color = 'bg-emerald-500';
        text = 'text-emerald-700';
        bg = 'bg-emerald-50';
    } else if (score >= 60) {
        color = 'bg-amber-500';
        text = 'text-amber-700';
        bg = 'bg-amber-50';
    }

    return (
        <div className={`p-4 rounded-xl border border-gray-100 ${bg} flex flex-col justify-between`}>
            <span className={`text-sm font-bold ${text} mb-3`}>{label}</span>
            <div className="flex items-end justify-between">
                <span className={`text-2xl font-black ${text}`}>{score}</span>
                
                <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1.5">
                    <div className={`h-full ${color}`} style={{ width: `${score}%` }}></div>
                </div>
            </div>
        </div>
    );
}
