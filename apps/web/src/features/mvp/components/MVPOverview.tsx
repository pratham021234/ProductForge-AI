import React from 'react';
import { MVPPlan } from '../types';
import { Edit2, LayoutTemplate } from 'lucide-react';
import { useMVPUIStore } from '../store/uiStore';

export function MVPOverview({ plan }: { plan: MVPPlan }) {
  const openAddGroupModal = useMVPUIStore(s => s.openAddGroupModal);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-indigo-100 text-indigo-700 p-2 rounded-lg">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">{plan.title}</h2>
          <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
            {plan.status}
          </span>
          <span className="text-sm text-gray-500 font-medium">v{plan.version}</span>
        </div>
        <p className="text-gray-600 max-w-3xl leading-relaxed mt-2">{plan.description || "No description provided."}</p>
      </div>
      
      <div className="flex shrink-0 gap-3">
        {/* Placeholder for future edit plan settings */}
        <button className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors shadow-sm">
          <Edit2 className="w-4 h-4" /> Edit Details
        </button>
        <button 
          onClick={openAddGroupModal}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          + Add Group
        </button>
      </div>
    </div>
  );
}
