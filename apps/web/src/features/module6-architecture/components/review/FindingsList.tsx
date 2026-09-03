import React, { useState } from 'react';
import { ArchitectureReviewFinding } from '../../types';
import { AlertTriangle, AlertCircle, Info, ShieldCheck } from 'lucide-react';

interface Props {
    findings: ArchitectureReviewFinding[];
}

export function FindingsList({ findings }: Props) {
    const [filterSev, setFilterSev] = useState<string>('all');
    const [filterCat, setFilterCat] = useState<string>('all');

    const filtered = findings.filter(f => {
        if (filterSev !== 'all' && f.severity !== filterSev) return false;
        if (filterCat !== 'all' && f.category !== filterCat) return false;
        return true;
    });

    const getSeverityBadge = (severity: string) => {
        switch (severity) {
            case 'critical': return <span className="bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> Critical</span>;
            case 'high': return <span className="bg-orange-100 text-orange-700 border border-orange-200 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><AlertCircle className="w-3 h-3"/> High</span>;
            case 'medium': return <span className="bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Medium</span>;
            case 'low': return <span className="bg-gray-100 text-gray-700 border border-gray-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Low</span>;
            default: return <span className="bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><Info className="w-3 h-3"/> Info</span>;
        }
    };

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-100 shrink-0 flex gap-4">
                <select 
                    value={filterSev}
                    onChange={(e) => setFilterSev(e.target.value)}
                    className="text-xs font-bold bg-white border border-gray-300 rounded-lg px-2 py-1.5 focus:ring-0"
                >
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                    <option value="info">Info</option>
                </select>

                <select 
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    className="text-xs font-bold bg-white border border-gray-300 rounded-lg px-2 py-1.5 focus:ring-0"
                >
                    <option value="all">All Categories</option>
                    <option value="security">Security</option>
                    <option value="scalability">Scalability</option>
                    <option value="reliability">Reliability</option>
                    <option value="performance">Performance</option>
                    <option value="infrastructure">Infrastructure</option>
                    <option value="ai_safety">AI Safety</option>
                </select>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {filtered.length === 0 ? (
                    <div className="text-center text-gray-500 py-12 font-medium text-sm">
                        No findings match the current filters.
                    </div>
                ) : (
                    filtered.map((finding) => (
                        <div key={finding.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex gap-2 items-center">
                                    {getSeverityBadge(finding.severity)}
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                                        {finding.category}
                                    </span>
                                </div>
                                <span className="text-[10px] font-bold uppercase text-gray-400">
                                    Effort: {finding.effort}
                                </span>
                            </div>
                            
                            <h4 className="text-base font-bold text-gray-900 mb-2">{finding.title}</h4>
                            
                            <div className="space-y-3">
                                <div>
                                    <span className="text-xs font-bold text-gray-900 block mb-0.5">Description</span>
                                    <p className="text-sm text-gray-600 leading-relaxed">{finding.description}</p>
                                </div>
                                
                                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <span className="text-xs font-bold text-gray-900 block mb-1">Impact</span>
                                    <p className="text-xs text-gray-600">{finding.impact}</p>
                                </div>

                                <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                                    <span className="text-xs font-bold text-indigo-900 block mb-1 flex items-center gap-1">
                                        <ShieldCheck className="w-3 h-3" /> Recommendation
                                    </span>
                                    <p className="text-sm text-indigo-800 font-medium">{finding.recommendation_text}</p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
