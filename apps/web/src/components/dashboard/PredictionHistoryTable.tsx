import React from 'react';

interface Prediction {
  id: string;
  success_probability: number;
  confidence_score: number;
  risk_level: string;
  created_at: string;
}

interface PredictionHistoryTableProps {
  predictions: Prediction[];
}

export function PredictionHistoryTable({ predictions }: PredictionHistoryTableProps) {
  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow mt-6">
      <div className="p-6 pb-4">
        <h2 className="text-xl font-semibold leading-none tracking-tight">Prediction History</h2>
      </div>
      <div className="p-0">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Probability</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Confidence</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Risk Level</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {predictions.map((p) => (
                <tr key={p.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <td className="p-4 align-middle">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="p-4 align-middle font-semibold">{p.success_probability.toFixed(1)}%</td>
                  <td className="p-4 align-middle text-muted-foreground">{p.confidence_score.toFixed(1)}%</td>
                  <td className="p-4 align-middle">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      p.risk_level === 'High Risk' ? 'bg-red-100 text-red-800' :
                      p.risk_level === 'Medium Risk' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {p.risk_level}
                    </span>
                  </td>
                </tr>
              ))}
              {predictions.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-muted-foreground">No predictions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
