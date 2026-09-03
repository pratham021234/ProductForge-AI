import React, { useState } from 'react';
import { ArchitectureReview } from '../../types';
import { ArrowLeft, History, Download, AlertTriangle, CheckCircle2, Info, ArrowUpRight } from 'lucide-react';
import { FindingsList } from './FindingsList';

interface Props {
  review: ArchitectureReview;
  onBack: () => void;
  history: ArchitectureReview[];
  onSelectHistory: (review: ArchitectureReview) => void;
}

export function ReviewDashboard({ review, onBack, history, onSelectHistory }: Props) {
    const [activeTab, setActiveTab] = useState<'findings' | 'recommendations'>('recommendations');
    
    const criticalCount = review.findings.filter(f => f.severity === 'critical').length;
    const highCount = review.findings.filter(f => f.severity === 'high').length;
    const medCount = review.findings.filter(f => f.severity === 'medium').length;

    const handleExportJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(review, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href",     dataStr);
        downloadAnchorNode.setAttribute("download", `architecture-review-${review.id}.json`);
        document.body.appendChild(downloadAnchorNode); 
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[900px]">
            {/* Header */}
            <div className="border-b border-gray-100 p-4 bg-gray-50 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={onBack}
                        className="p-1.5 text-gray-400 hover:text-gray-700 bg-white border border-gray-200 rounded shadow-sm transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">Architecture Audit Report</h2>
                        <div className="text-xs text-gray-500 font-medium">
                            Score: {review.overall_score}/100 • Generated {new Date(review.created_at).toLocaleString()}
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 mr-4">
                        <History className="w-4 h-4 text-gray-400" />
                        <select 
                            className="text-sm font-medium bg-transparent border-none text-gray-600 focus:ring-0 cursor-pointer"
                            value={review.id}
                            onChange={(e) => {
                                const selected = history.find(h => h.id === e.target.value);
                                if (selected) onSelectHistory(selected);
                            }}
                        >
                            {history.map(h => (
                                <option key={h.id} value={h.id}>
                                    {new Date(h.created_at).toLocaleDateString()} (Score: {h.overall_score})
                                </option>
                            ))}
                        </select>
                    </div>

                    <button 
                        onClick={handleExportJSON}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <Download className="w-4 h-4" /> Export JSON
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Col: Summary & Recs */}
                <div className="w-[45%] border-r border-gray-100 bg-white overflow-y-auto flex flex-col">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="text-lg font-black text-gray-900 mb-2">Executive Summary</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">{review.summary}</p>
                    </div>

                    <div className="p-6 bg-gray-50/50 border-b border-gray-100">
                        <div className="flex gap-4 mb-4">
                            <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg border border-red-100 flex-1">
                                <div className="text-xs font-bold uppercase tracking-wider mb-1">Critical</div>
                                <div className="text-2xl font-black">{criticalCount}</div>
                            </div>
                            <div className="bg-orange-50 text-orange-700 px-3 py-2 rounded-lg border border-orange-100 flex-1">
                                <div className="text-xs font-bold uppercase tracking-wider mb-1">High</div>
                                <div className="text-2xl font-black">{highCount}</div>
                            </div>
                            <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg border border-blue-100 flex-1">
                                <div className="text-xs font-bold uppercase tracking-wider mb-1">Medium</div>
                                <div className="text-2xl font-black">{medCount}</div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 flex-1">
                        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2">Top Recommendations</h3>
                        <div className="space-y-4">
                            {review.recommendations.map((rec, i) => (
                                <div key={i} className="flex gap-3">
                                    <div className="shrink-0 mt-0.5">
                                        <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                                            rec.priority === 'critical' ? 'bg-red-100 text-red-700' :
                                            rec.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                            {i + 1}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-900">{rec.title}</h4>
                                        <p className="text-xs text-gray-600 mt-1 mb-2">{rec.description}</p>
                                        <div className="flex gap-2">
                                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                                                {rec.category}
                                            </span>
                                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                                                Effort: {rec.estimated_effort}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Col: Findings */}
                <div className="w-[55%] bg-gray-50 overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-gray-200 bg-white shadow-sm z-10 shrink-0">
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setActiveTab('recommendations')} // Placeholder for future tabs
                                className="text-sm font-bold text-indigo-600 border-b-2 border-indigo-600 pb-1"
                            >
                                All Findings ({review.findings.length})
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-hidden relative">
                        <FindingsList findings={review.findings} />
                    </div>
                </div>
            </div>
        </div>
    );
}
