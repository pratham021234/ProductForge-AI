'use client';

import React, { useState, useEffect } from 'react';
import { X, Copy, Globe, Lock, AlertTriangle, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface ShareDialogProps {
  projectId: string;
  reportId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareDialog({ projectId, reportId, isOpen, onClose }: ShareDialogProps) {
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);

  // Fetch current share status
  const { data: shareData, isLoading } = useQuery({
    queryKey: ['report-share', reportId],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports/${reportId}/share`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch share status');
      return res.json();
    },
    enabled: isOpen,
  });

  // Enable share mutation
  const enableShare = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports/${reportId}/share`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to enable sharing');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report-share', reportId] });
    }
  });

  // Revoke share mutation
  const revokeShare = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8000/api/v1/projects/${projectId}/reports/${reportId}/share`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to revoke sharing');
      return res.json();
    },
    onSuccess: () => {
      setShowRevokeConfirm(false);
      queryClient.invalidateQueries({ queryKey: ['report-share', reportId] });
    }
  });

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setShowRevokeConfirm(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const fullShareUrl = shareData?.share_url 
    ? `${window.location.origin}${shareData.share_url}` 
    : '';

  const handleCopy = () => {
    if (fullShareUrl) {
      navigator.clipboard.writeText(fullShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold text-gray-900">Share Report</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
            </div>
          ) : shareData?.enabled ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-sm text-green-700 bg-green-50 p-3 rounded-lg border border-green-200">
                <Globe className="w-5 h-5 shrink-0" />
                <p>Anyone with this link can view this report. They cannot edit it.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Share Link</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={fullShareUrl}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-600 text-sm focus:outline-none"
                  />
                  <button 
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition text-sm font-medium shrink-0"
                  >
                    {copied ? 'Copied!' : <><Copy className="w-4 h-4" /> Copy</>}
                  </button>
                </div>
              </div>

              {showRevokeConfirm ? (
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 space-y-3 mt-4">
                  <div className="flex gap-2 text-red-800">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-medium">Revoke report access? Existing links will immediately stop working.</p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => setShowRevokeConfirm(false)}
                      className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => revokeShare.mutate()}
                      disabled={revokeShare.isPending}
                      className="px-3 py-1.5 text-sm text-white bg-red-600 hover:bg-red-700 rounded-md transition font-medium flex items-center gap-2"
                    >
                      {revokeShare.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Revoke Access
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t">
                  <button 
                    onClick={() => setShowRevokeConfirm(true)}
                    className="text-sm font-medium text-red-600 hover:text-red-700 hover:underline"
                  >
                    Revoke Access
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Lock className="w-6 h-6 text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Sharing Disabled</h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">This report is currently private. Only authorized project members can view it.</p>
              </div>
              <button 
                onClick={() => enableShare.mutate()}
                disabled={enableShare.isPending}
                className="mt-4 flex items-center justify-center gap-2 w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition font-medium"
              >
                {enableShare.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                Enable Public Sharing
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
