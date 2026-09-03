import React from 'react';
import { Module5MVPScope, Module5MVPScopeItem } from '../types';
import { Rocket, Clock, Ban, LayoutDashboard } from 'lucide-react';

export function ScopeDashboard({ scope }: { scope: Module5MVPScope }) {
  if (!scope) return null;

  const buildNow = scope.items.filter(i => i.category === 'BUILD_NOW');
  const buildLater = scope.items.filter(i => i.category === 'BUILD_LATER');
  const avoid = scope.items.filter(i => i.category === 'AVOID');

  const renderCard = (item: Module5MVPScopeItem, accentColor: string) => (
    <div key={item.id} className={`bg-white p-4 rounded-xl shadow-sm border-l-4 ${accentColor} border-y border-r border-gray-200 hover:-translate-y-0.5 transition-transform duration-200`}>
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-gray-900 text-sm leading-tight">{item.feature_name}</h4>
        <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-mono font-bold">
          {item.priority_score}
        </span>
      </div>
      <p className="text-xs text-gray-600 mt-2">{item.reasoning}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Executive Summary */}
      <div className="bg-indigo-900 text-white p-8 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-800 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/3" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-800 p-2 rounded-lg"><LayoutDashboard className="w-5 h-5 text-indigo-300" /></div>
            <h2 className="text-xl font-bold">Executive Summary</h2>
          </div>
          <p className="text-indigo-100 leading-relaxed max-w-4xl text-lg">
            {scope.summary || "The AI PM Agent has analyzed your feature priorities and generated the optimal MVP scope strategy below."}
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-5 rounded-xl text-center shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Total Features</p>
          <p className="text-3xl font-black text-gray-900 mt-1">{scope.items.length}</p>
        </div>
        <div className="bg-white border border-gray-200 p-5 rounded-xl text-center shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase tracking-wide">Build Now</p>
          <p className="text-3xl font-black text-emerald-900 mt-1">{buildNow.length}</p>
        </div>
        <div className="bg-white border border-gray-200 p-5 rounded-xl text-center shadow-sm">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-wide">Build Later</p>
          <p className="text-3xl font-black text-blue-900 mt-1">{buildLater.length}</p>
        </div>
        <div className="bg-white border border-gray-200 p-5 rounded-xl text-center shadow-sm">
          <p className="text-xs font-bold text-red-600 uppercase tracking-wide">Avoid</p>
          <p className="text-3xl font-black text-red-900 mt-1">{avoid.length}</p>
        </div>
      </div>

      {/* Scope Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Build Now */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 min-h-[500px]">
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="bg-emerald-100 p-2 rounded-full text-emerald-600">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Build Now</h3>
              <p className="text-xs text-gray-500">MVP Launch Requirements</p>
            </div>
          </div>
          <div className="space-y-3">
            {buildNow.map(item => renderCard(item, 'border-emerald-500'))}
            {buildNow.length === 0 && <p className="text-sm text-gray-500 text-center py-10">No items selected for MVP.</p>}
          </div>
        </div>

        {/* Build Later */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 min-h-[500px]">
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="bg-blue-100 p-2 rounded-full text-blue-600">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Build Later</h3>
              <p className="text-xs text-gray-500">Post-launch roadmap (V2+)</p>
            </div>
          </div>
          <div className="space-y-3">
            {buildLater.map(item => renderCard(item, 'border-blue-500'))}
            {buildLater.length === 0 && <p className="text-sm text-gray-500 text-center py-10">No items pushed to V2.</p>}
          </div>
        </div>

        {/* Avoid */}
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200 min-h-[500px]">
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="bg-red-100 p-2 rounded-full text-red-600">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Avoid</h3>
              <p className="text-xs text-gray-500">Low value or distracting</p>
            </div>
          </div>
          <div className="space-y-3">
            {avoid.map(item => renderCard(item, 'border-red-500'))}
            {avoid.length === 0 && <p className="text-sm text-gray-500 text-center py-10">No items avoided.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
