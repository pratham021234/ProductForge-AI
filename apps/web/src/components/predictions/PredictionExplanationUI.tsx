import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

interface FeatureFactor {
  feature: string;
  impact: number;
  direction: string;
}

interface ExplanationResponse {
  prediction_id: string;
  success_probability: number;
  confidence_score: number;
  positive_factors: FeatureFactor[];
  negative_factors: FeatureFactor[];
  feature_importance: FeatureFactor[];
  summary: string;
  risk_analysis: string;
  recommendations: string[];
}

interface PredictionExplanationUIProps {
  explanation: ExplanationResponse;
}

export function PredictionExplanationUI({ explanation }: PredictionExplanationUIProps) {
  
  // Format data for Recharts Feature Importance (Global)
  const importanceData = explanation.feature_importance.map(f => ({
    name: f.feature,
    value: f.impact, // absolute value for global importance
    fill: '#8884d8'
  }));

  // Format data for Local SHAP Impact
  const impactData = [...explanation.positive_factors, ...explanation.negative_factors]
    .map(f => ({
      name: f.feature,
      impact: f.impact,
      fill: f.direction === 'positive' ? '#10b981' : '#ef4444' // Emerald-500 and Red-500
    }))
    .sort((a, b) => b.impact - a.impact);

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl border bg-white shadow-sm flex flex-col justify-center items-center">
          <p className="text-sm text-gray-500 font-medium mb-1">Success Probability</p>
          <p className="text-4xl font-bold text-gray-900">{explanation.success_probability.toFixed(1)}%</p>
        </div>
        <div className="p-6 rounded-xl border bg-white shadow-sm flex flex-col justify-center items-center">
          <p className="text-sm text-gray-500 font-medium mb-1">Confidence Score</p>
          <p className="text-4xl font-bold text-gray-900">{explanation.confidence_score.toFixed(1)}%</p>
        </div>
        <div className="p-6 rounded-xl border bg-white shadow-sm flex flex-col justify-center items-center">
          <p className="text-sm text-gray-500 font-medium mb-1">Risk Level</p>
          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
            explanation.success_probability < 40 ? 'bg-red-100 text-red-800' :
            explanation.success_probability < 70 ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            {explanation.success_probability < 40 ? 'High Risk' : explanation.success_probability < 70 ? 'Medium Risk' : 'Low Risk'}
          </span>
        </div>
      </div>

      {/* AI Explanation & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-xl border bg-white shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Explanation</h3>
            <p className="text-gray-700 leading-relaxed mb-4">{explanation.summary}</p>
            <p className="text-gray-700 leading-relaxed">{explanation.risk_analysis}</p>
          </div>
          
          <div className="p-6 rounded-xl border bg-white shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Strategic Recommendations</h3>
            <ul className="space-y-3">
              {explanation.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start">
                  <span className="flex-shrink-0 h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">{i+1}</span>
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Top Factors */}
        <div className="space-y-6">
          <div className="p-6 rounded-xl border bg-white shadow-sm">
            <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span> Top Positive Factors
            </h3>
            <ul className="space-y-2">
              {explanation.positive_factors.map(f => (
                <li key={f.feature} className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">{f.feature}</span>
                  <span className="text-green-600 font-medium">+{f.impact.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-xl border bg-white shadow-sm">
            <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span> Top Negative Factors
            </h3>
            <ul className="space-y-2">
              {explanation.negative_factors.map(f => (
                <li key={f.feature} className="flex justify-between items-center text-sm">
                  <span className="text-gray-700">{f.feature}</span>
                  <span className="text-red-600 font-medium">{f.impact.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border bg-white shadow-sm h-96">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">SHAP Feature Impact</h3>
          <p className="text-xs text-gray-500 mb-4">Shows how much each feature pushes the probability higher (green) or lower (red).</p>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart layout="vertical" data={impactData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
              <Tooltip formatter={(value: any) => Number(value || 0).toFixed(2)} />
              <Bar dataKey="impact">
                {impactData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 rounded-xl border bg-white shadow-sm h-96">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Feature Importance</h3>
          <p className="text-xs text-gray-500 mb-4">Relative importance of features based on magnitude.</p>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={importanceData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 12}} />
              <YAxis />
              <Tooltip formatter={(value: any) => `${Number(value || 0).toFixed(1)}%`} />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
