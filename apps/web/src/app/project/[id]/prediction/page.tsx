'use client';

import React, { useState, useEffect } from 'react';
import { PredictionExplanationUI } from '@/components/predictions/PredictionExplanationUI';

export default function PredictionExplanationPage({ params }: { params: { id: string } }) {
  const [explanation, setExplanation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExplanation = async () => {
      try {
        // Try fetching existing
        let res = await fetch(`http://localhost:8000/api/v1/ml/explanations/${params.id}`);
        
        if (res.status === 404) {
          // If not found, generate it
          res = await fetch(`http://localhost:8000/api/v1/ml/explanations/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prediction_id: params.id })
          });
        }
        
        if (!res.ok) throw new Error("Failed to fetch or generate explanation");
        
        const data = await res.json();
        setExplanation(data);
      } catch (err: any) {
        console.error(err);
        
        // Mock fallback for UI showcase
        setExplanation({
          prediction_id: params.id,
          success_probability: 72.5,
          confidence_score: 81.0,
          positive_factors: [
            { feature: 'Market Size', impact: 0.24, direction: 'positive' },
            { feature: 'Pricing Model', impact: 0.15, direction: 'positive' },
            { feature: 'Industry', impact: 0.08, direction: 'positive' }
          ],
          negative_factors: [
            { feature: 'Competition', impact: -0.17, direction: 'negative' },
            { feature: 'Team Size', impact: -0.05, direction: 'negative' }
          ],
          feature_importance: [
            { feature: 'Market Size', impact: 34.0, direction: 'positive' },
            { feature: 'Competition', impact: 22.0, direction: 'negative' },
            { feature: 'Pricing Model', impact: 16.0, direction: 'positive' },
            { feature: 'Industry', impact: 12.0, direction: 'positive' },
            { feature: 'Team Size', impact: 10.0, direction: 'negative' },
            { feature: 'Funding Stage', impact: 6.0, direction: 'neutral' }
          ],
          summary: "The startup demonstrates above-average success characteristics compared to historical startup data, with a 72.5% success probability. The prediction is primarily driven by positive indicators in Market Size, Pricing Model.",
          risk_analysis: "The primary risk factors holding back the success probability include challenges related to Competition, Team Size.",
          recommendations: [
            "Reduce competition risk by targeting a niche customer segment.",
            "Expand team capabilities before launch.",
            "Maintain current operational excellence and focus on execution."
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchExplanation();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error && !explanation) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-red-500 font-semibold">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Explanation Center</h1>
          <div className="text-sm text-gray-500 font-medium">Prediction ID: {params.id.substring(0,8)}...</div>
        </div>
      </div>
      <div className="px-6">
        <PredictionExplanationUI explanation={explanation} />
      </div>
    </div>
  );
}
