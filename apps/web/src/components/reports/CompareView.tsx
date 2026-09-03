import React, { useEffect, useState } from 'react';
import { compareVersions } from '@/lib/api/reports';
import { X, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface CompareViewProps {
  projectId: string;
  reportId: string;
  v1Id: string;
  v2Id: string;
  onClose: () => void;
}

export default function CompareView({ projectId, reportId, v1Id, v2Id, onClose }: CompareViewProps) {
  const [diff, setDiff] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDiff() {
      try {
        setLoading(true);
        const data = await compareVersions(projectId, reportId, v1Id, v2Id);
        setDiff(data);
      } catch (err) {
        console.error('Failed to compare versions', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDiff();
  }, [projectId, reportId, v1Id, v2Id]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-600 font-medium animate-pulse">Analyzing version differences...</p>
      </div>
    );
  }

  const sections = Object.keys(diff || {}).sort();

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center z-10 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
            Version Comparison
            <span className="text-sm font-medium bg-gray-100 text-gray-600 px-3 py-1 rounded-full flex items-center gap-2">
              Target <ArrowRight className="w-3 h-3" /> Source
            </span>
          </h2>
        </div>
        <button 
          onClick={onClose}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2"
        >
          <X className="w-4 h-4" /> Close Comparison
        </button>
      </div>

      <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
        {sections.map(sectionKey => {
          const change = diff[sectionKey];
          if (change.status === 'unchanged') return null;

          return (
            <div key={sectionKey} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 uppercase tracking-wide text-sm">{sectionKey.replace(/_/g, ' ')}</h3>
                {change.status === 'added' ? (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Added
                  </span>
                ) : change.status === 'removed' ? (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    <X className="w-3.5 h-3.5" /> Removed
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-orange-700 bg-orange-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    <AlertCircle className="w-3.5 h-3.5" /> Modified
                  </span>
                )}
              </div>
              
              <div className="p-0">
                {change.status === 'modified' ? (
                  <div className="grid grid-cols-2 divide-x divide-gray-200">
                    <div className="p-6 bg-red-50/30">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b pb-2">Previous Value</h4>
                      <pre className="text-xs text-red-900 font-mono whitespace-pre-wrap break-words">
                        {JSON.stringify(change.v2, null, 2)}
                      </pre>
                    </div>
                    <div className="p-6 bg-green-50/30">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b pb-2">New Value</h4>
                      <pre className="text-xs text-green-900 font-mono whitespace-pre-wrap break-words">
                        {JSON.stringify(change.v1, null, 2)}
                      </pre>
                    </div>
                  </div>
                ) : change.status === 'added' ? (
                  <div className="p-6 bg-green-50/30">
                    <pre className="text-xs text-green-900 font-mono whitespace-pre-wrap break-words">
                      {JSON.stringify(change.data, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="p-6 bg-red-50/30">
                    <pre className="text-xs text-red-900 font-mono whitespace-pre-wrap break-words">
                      {/* No data shown usually for removed, or show old data */}
                      Removed from report
                    </pre>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {sections.every(s => diff[s].status === 'unchanged') && (
          <div className="text-center py-24 bg-white rounded-xl border border-dashed border-gray-300">
            <CheckCircle2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900">No Structural Differences</h3>
            <p className="text-gray-500 mt-2">These two versions have identical sections and structured data.</p>
          </div>
        )}
      </div>
    </div>
  );
}
