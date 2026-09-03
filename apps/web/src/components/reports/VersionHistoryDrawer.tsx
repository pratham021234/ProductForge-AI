import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getVersions, restoreVersion } from '@/lib/api/reports';
import { X, Clock, Edit, FileText, RotateCcw, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface VersionHistoryDrawerProps {
  projectId: string;
  reportId: string;
  isOpen: boolean;
  onClose: () => void;
  onCompare: (v1: string, v2: string) => void;
}

export default function VersionHistoryDrawer({
  projectId,
  reportId,
  isOpen,
  onClose,
  onCompare
}: VersionHistoryDrawerProps) {
  
  const { data: versions, isLoading, refetch } = useQuery({
    queryKey: ['reports', projectId, reportId, 'versions'],
    queryFn: () => getVersions(projectId, reportId),
    enabled: isOpen
  });

  const handleRestore = async (versionId: string) => {
    if (confirm("Restore this version? This will create a new version based on this snapshot. Existing versions will not be deleted.")) {
      await restoreVersion(projectId, reportId, versionId);
      refetch();
      // Optionally trigger a full page reload or invalidate queries
      window.location.reload();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 transition-opacity" onClick={onClose} />
      
      <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
        <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-gray-900">Version History</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : versions?.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No versions yet.</p>
              <p className="text-gray-400 text-sm mt-1">Generate your first report to create the initial version.</p>
            </div>
          ) : (
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
              
              {versions?.map((version, index) => {
                const isCurrent = index === 0;
                return (
                  <div key={version.id} className="relative flex items-start gap-4 group">
                    <div className={`mt-1 flex-shrink-0 w-3 h-3 rounded-full border-2 bg-white ${isCurrent ? 'border-indigo-600 bg-indigo-600 shadow-[0_0_0_4px_rgba(79,70,229,0.2)]' : 'border-gray-300 group-hover:border-indigo-400'}`} />
                    
                    <div className={`flex-1 bg-white border ${isCurrent ? 'border-indigo-200 shadow-md ring-1 ring-indigo-50' : 'border-gray-100 shadow-sm'} rounded-xl p-4 transition-all`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-sm ${isCurrent ? 'text-indigo-900' : 'text-gray-900'}`}>
                            Version {version.version_number}
                          </span>
                          {isCurrent && (
                            <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 font-medium">
                          {formatDistanceToNow(new Date(version.created_at), { addSuffix: true })}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs text-gray-600 mb-3 font-medium">
                        {version.version_label?.includes('Manual') ? (
                          <Edit className="w-3.5 h-3.5 text-orange-500" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-blue-500" />
                        )}
                        {version.version_label || 'Report Generated'}
                      </div>
                      
                      {version.change_summary && (
                        <p className="text-xs text-gray-500 mb-4 bg-gray-50 p-2 rounded leading-relaxed border border-gray-100">
                          {version.change_summary}
                        </p>
                      )}
                      
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                        {!isCurrent && (
                          <button 
                            onClick={() => handleRestore(version.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-gray-900 text-white hover:bg-gray-800 rounded-lg transition shadow-sm"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Restore
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            if (versions[0]) {
                              onCompare(versions[0].id, version.id);
                              onClose();
                            }
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition"
                        >
                          Compare
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
