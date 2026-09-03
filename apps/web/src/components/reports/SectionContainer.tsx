'use client';

import React, { useState } from 'react';
import RegenerateButton from './RegenerateButton';
import StructuredEditor from './StructuredEditor';
import { Pencil, Save, X } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useUpdateReportSection } from '@/hooks/useReports';

interface SectionContainerProps {
  id: string;
  title: string;
  sectionKey: string;
  sectionData: any;
  onRegenerate: () => void;
  isGenerating: boolean;
  children: React.ReactNode;
}

export default function SectionContainer({
  id,
  title,
  sectionKey,
  sectionData,
  onRegenerate,
  isGenerating,
  children
}: SectionContainerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  
  const params = useParams();
  const projectId = params.id as string;
  const reportId = params.reportId as string;
  
  const updateSection = useUpdateReportSection();

  const handleEdit = () => {
    setEditData(JSON.parse(JSON.stringify(sectionData?.data || {})));
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(null);
  };

  const handleSave = () => {
    updateSection.mutate({
      projectId,
      reportId,
      sectionKey,
      data: editData
    }, {
      onSuccess: () => {
        setIsEditing(false);
      }
    });
  };

  return (
    <div id={id} className="scroll-mt-24 pt-8 border-t border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
          {isEditing && (
            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Editing
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleCancel}
                disabled={updateSection.isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-md transition"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={updateSection.isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 rounded-md transition shadow-sm disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" /> {updateSection.isPending ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleEdit}
                disabled={isGenerating || !sectionData || sectionData.status !== 'available'}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition border border-transparent hover:border-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Section
              </button>
              <RegenerateButton sectionName={title} onRegenerate={onRegenerate} isGenerating={isGenerating} />
            </>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="bg-white p-6 rounded-xl border border-indigo-200 shadow-inner">
          <StructuredEditor 
            data={editData} 
            onChange={(newData) => setEditData(newData)} 
            isRoot={true} 
          />
        </div>
      ) : (
        <div className="space-y-8">
          {children}
        </div>
      )}
    </div>
  );
}
