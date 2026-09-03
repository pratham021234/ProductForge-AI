import React from 'react';
import { Layers, RefreshCw, Copy, Check } from 'lucide-react';
import { ArchitectureStack, TechStackItem } from '../../types';

export function TechStackResult({ stack, onRegenerate }: { stack: ArchitectureStack, onRegenerate: () => void }) {
  const rec = stack.recommendation;
  const [copied, setCopied] = React.useState(false);

  if (!rec) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(rec, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const TechCard = ({ title, item }: { title: string, item: TechStackItem }) => (
    <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-1">{title}</h3>
      <p className="text-xl font-black text-gray-900 mb-2">{item.technology}</p>
      
      <div className="mb-4">
        <p className="text-xs font-bold text-gray-900 uppercase mb-1">Why?</p>
        <p className="text-sm text-gray-600 leading-relaxed">{item.reason}</p>
      </div>

      {item.alternatives && item.alternatives.length > 0 && item.alternatives[0] !== "None" && (
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Alternatives</p>
          <div className="flex flex-wrap gap-2">
            {item.alternatives.map((alt: string) => (
              <span key={alt} className="px-2 py-1 bg-white border border-gray-200 rounded text-xs font-medium text-gray-600">
                {alt}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Recommended Architecture</h2>
            <p className="text-sm text-gray-500">Generated based on industry, scale, and budget constraints.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button onClick={handleCopy} className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-100 transition-colors">
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
          <button onClick={onRegenerate} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 text-sm font-bold rounded-lg hover:bg-indigo-100 transition-colors">
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="p-6 bg-indigo-50/50 border-b border-gray-100 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <p className="text-indigo-900 text-sm font-medium leading-relaxed max-w-3xl">
          {rec.summary}
        </p>
        <div className="shrink-0 text-right">
          <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Style</p>
          <p className="text-lg font-black text-indigo-900">{rec.architecture_style}</p>
          <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider mt-2">Deployment</p>
          <p className="text-sm font-bold text-indigo-900">{rec.deployment}</p>
        </div>
      </div>

      {/* Stack Grid */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TechCard title="Frontend" item={rec.frontend} />
        <TechCard title="Backend" item={rec.backend} />
        <TechCard title="Database" item={rec.database} />
        <TechCard title="Cache" item={rec.cache} />
        <TechCard title="Storage" item={rec.storage} />
        <TechCard title="AI / LLM" item={rec.ai} />
        <TechCard title="Vector Database" item={rec.vector_database} />
      </div>

      {/* Footer Confidence */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-sm">
        <span className="font-bold text-gray-500">AI Recommendation Confidence</span>
        <span className="font-black text-gray-900">{(stack.confidence_score! * 100).toFixed(0)}%</span>
      </div>

    </div>
  );
}
