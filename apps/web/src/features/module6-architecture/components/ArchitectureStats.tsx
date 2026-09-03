import React from 'react';
import { Architecture } from '../types';
import { Layers, Clock, Activity } from 'lucide-react';

export function ArchitectureStats({ architectures }: { architectures: Architecture[] }) {
  const latestArch = architectures.length > 0 ? architectures[0] : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-indigo-100 p-3 rounded-lg text-indigo-600">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-500 uppercase">Total Versions</p>
          <p className="text-2xl font-black text-gray-900">{architectures.length}</p>
        </div>
      </div>
      
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
          <Activity className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-500 uppercase">Latest Version</p>
          <p className="text-2xl font-black text-gray-900">{latestArch ? latestArch.version : 'N/A'}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm flex items-center gap-4">
        <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-500 uppercase">Last Updated</p>
          <p className="text-2xl font-black text-gray-900 text-sm mt-1 truncate">
            {latestArch ? new Date(latestArch.updated_at).toLocaleDateString() : 'Never'}
          </p>
        </div>
      </div>
    </div>
  );
}
