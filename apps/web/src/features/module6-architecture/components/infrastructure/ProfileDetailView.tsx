import React, { useState } from 'react';
import { ArchitectureInfrastructure } from '../../types';
import { SystemDiagramViewer } from '../system-arch/SystemDiagramViewer';
import { ServiceOverrideModal } from './ServiceOverrideModal';
import { Activity, ShieldCheck, Database, Zap, PenSquare, ArrowRight, Gauge } from 'lucide-react';

interface Props {
  profile: ArchitectureInfrastructure;
  projectId: string;
  architectureId: string;
  onRefresh: () => void;
}

export function ProfileDetailView({ profile, projectId, architectureId, onRefresh }: Props) {
  
  const [overrideModal, setOverrideModal] = useState<{ isOpen: boolean, category: string, currentService: string } | null>(null);

  return (
    <div className="flex h-full bg-white">
        {/* Left Col: Details */}
        <div className="w-1/2 border-r border-gray-100 overflow-y-auto p-8">
            <div className="mb-8">
                <h2 className="text-2xl font-black text-gray-900 capitalize mb-1">{profile.profile} Profile</h2>
                <div className="flex items-center gap-4 text-sm">
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full shadow-sm">Fit Score: {profile.fit_score}/100</span>
                    <span className="text-gray-500 font-medium">Estimated: <span className="text-gray-900 font-bold">${profile.estimated_monthly_min} - ${profile.estimated_monthly_max}</span> / mo</span>
                </div>
            </div>

            {/* Services List */}
            <div className="mb-10">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                    <Database className="w-4 h-4 text-indigo-500" /> Provisioned Services
                </h3>
                <div className="space-y-4">
                    {profile.recommendation_data.services?.map((s, i) => {
                        const override = profile.user_overrides?.[s.category];
                        const isOverridden = !!override;
                        return (
                            <div key={i} className="bg-gray-50 border border-gray-200 rounded-xl p-4 relative group">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{s.category}</h4>
                                        {isOverridden && (
                                            <span className="text-[10px] font-bold text-white bg-amber-500 px-2 rounded-full uppercase">User Override</span>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => setOverrideModal({ isOpen: true, category: s.category, currentService: isOverridden ? override.service : s.service })}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800"
                                    >
                                        <PenSquare className="w-3 h-3" /> Edit
                                    </button>
                                </div>
                                <div className="font-bold text-gray-900 text-lg mb-1">
                                    {isOverridden ? override.service : s.service}
                                </div>
                                <p className="text-sm text-gray-600">
                                    {isOverridden ? <span className="font-medium text-amber-700 block mb-1">Reason: {override.reasoning}</span> : null}
                                    {s.reasoning}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Deployment Plan */}
            <div className="mb-10">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-500" /> Deployment Sequence
                </h3>
                <div className="space-y-3 relative before:absolute before:inset-0 before:ml-[11px] before:h-full before:w-0.5 before:bg-gradient-to-b before:from-blue-200 before:to-transparent pl-8">
                    {profile.deployment_plan.steps?.map((step, i) => (
                        <div key={i} className="relative">
                            <div className="absolute -left-[32px] flex items-center justify-center w-6 h-6 rounded-full border border-white bg-blue-500 text-white shadow text-xs font-bold z-10">
                                {step.step || i + 1}
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
                                <h5 className="font-bold text-gray-900 text-sm mb-1">{step.title}</h5>
                                <p className="text-xs text-gray-600">{step.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            {/* Security */}
            <div className="mb-10">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" /> Security Posture
                </h3>
                <div className="grid grid-cols-1 gap-3">
                    {profile.security_recommendations.recommendations?.map((s, i) => (
                        <div key={i} className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-3">
                            <h5 className="font-bold text-emerald-900 text-sm mb-0.5 flex items-center gap-2"><ShieldCheck className="w-3 h-3 text-emerald-500"/> {s.feature}</h5>
                            <p className="text-xs text-emerald-700">{s.reasoning}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* DR & Scaling */}
            <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500" /> Disaster Recovery
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <span className="text-xs font-bold text-gray-400 block uppercase">Strategy</span>
                            <span className="text-sm font-medium text-gray-900">{profile.disaster_recovery?.backup_strategy || 'N/A'}</span>
                        </div>
                        <div className="flex gap-4">
                            <div className="bg-gray-50 border border-gray-200 p-2 rounded-lg flex-1 text-center">
                                <span className="text-xs font-bold text-gray-400 block uppercase">RPO</span>
                                <span className="font-black text-indigo-600">{profile.disaster_recovery?.rpo || 'N/A'}</span>
                            </div>
                            <div className="bg-gray-50 border border-gray-200 p-2 rounded-lg flex-1 text-center">
                                <span className="text-xs font-bold text-gray-400 block uppercase">RTO</span>
                                <span className="font-black text-indigo-600">{profile.disaster_recovery?.rto || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                        <Gauge className="w-4 h-4 text-purple-500" /> Scalability Path
                    </h3>
                    <div className="space-y-2">
                        {profile.scalability_strategy.strategy?.map((s, i) => (
                            <div key={i} className="flex gap-2 text-sm">
                                <span className="font-bold text-purple-600 min-w-[50px]">{s.stage}</span>
                                <ArrowRight className="w-4 h-4 text-gray-300 shrink-0 mt-0.5" />
                                <span className="text-gray-700">{s.description}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
        </div>

        {/* Right Col: Diagram */}
        <div className="w-1/2 bg-gray-50/50 relative">
            <SystemDiagramViewer mermaidCode={profile.architecture_diagram} onNodeClick={() => {}} />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm text-xs font-bold text-gray-600">
                Generated {profile.profile} Infrastructure
            </div>
        </div>

        {overrideModal && (
            <ServiceOverrideModal 
                isOpen={overrideModal.isOpen}
                onClose={() => setOverrideModal(null)}
                projectId={projectId}
                architectureId={architectureId}
                profile={profile.profile}
                category={overrideModal.category}
                currentService={overrideModal.currentService}
                onSuccess={onRefresh}
            />
        )}
    </div>
  );
}
