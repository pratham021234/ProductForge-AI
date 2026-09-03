"use client";
import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ArrowLeft, Database, Code, Cpu, FileText, ArrowRight } from 'lucide-react';
import { useArchitecture } from '@/features/module6-architecture/api';
import { TechStackCard } from '@/features/module6-architecture/components/tech-stack/TechStackCard';
import { DatabaseSchemaCard } from '@/features/module6-architecture/components/database-schema/DatabaseSchemaCard';
import { ERDiagramCard } from '@/features/module6-architecture/components/er-diagram/ERDiagramCard';
import { ApiSpecificationCard } from '@/features/module6-architecture/components/api-spec/ApiSpecificationCard';
import { SystemArchitectureCard } from '@/features/module6-architecture/components/system-arch/SystemArchitectureCard';
import { InfrastructureCard } from '@/features/module6-architecture/components/infrastructure/InfrastructureCard';
import { ArchitectureReviewCard } from '@/features/module6-architecture/components/review/ArchitectureReviewCard';

export default function ArchitectureDetailsPage() {
  const params = useParams();
  const projectId = params.id as string;
  const architectureId = params.architectureId as string;
  
  const { data, isLoading, error } = useArchitecture(projectId, architectureId);
  const arch = data?.data;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading Architecture Details...</p>
      </div>
    );
  }

  if (error || !arch) {
    return (
      <div className="max-w-3xl mx-auto mt-12 bg-red-50 text-red-700 p-6 rounded-xl border border-red-200">
        <h3 className="text-lg font-bold">Error Loading Architecture</h3>
        <p>The architecture record could not be found or you do not have permission.</p>
        <Link href={`/dashboard/projects/${projectId}/architecture`} className="mt-4 inline-block font-bold underline">
          Return to Architecture Center
        </Link>
      </div>
    );
  }

  const sections = [
    { title: "API Specification", icon: <Code className="w-5 h-5" />, desc: "RESTful API routes and schemas." },
    { title: "System Design", icon: <Cpu className="w-5 h-5" />, desc: "High-level architecture diagrams and cloud infrastructure." },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Back Navigation */}
        <Link 
          href={`/dashboard/projects/${projectId}/architecture`}
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Architecture Center
        </Link>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm mb-8">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-black text-gray-900">{arch.title}</h1>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-black">
                  {arch.version}
                </span>
                {arch.is_active ? (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-bold">Active</span>
                ) : (
                  <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-bold">Archived</span>
                )}
              </div>
              <p className="text-gray-600 mt-4 leading-relaxed max-w-3xl">
                {arch.description || "No description provided for this architectural iteration."}
              </p>
            </div>
            <div className="flex flex-col items-end gap-4">
              <div className="text-right">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Last Updated</p>
                <p className="text-gray-900 font-medium">{new Date(arch.updated_at).toLocaleDateString()}</p>
              </div>
              <Link 
                href={`/dashboard/projects/${projectId}/architecture/${architectureId}/report`}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <FileText className="w-5 h-5" /> View Final Blueprint <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Live Active Module - Tech Stack */}
        <div className="mb-8">
          <TechStackCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Live Active Module - Database Schema */}
        <div className="mb-8">
          <DatabaseSchemaCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Live Active Module - ER Diagram */}
        <div className="mb-8">
          <ERDiagramCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Live Active Module - API Specification */}
        <div className="mb-8">
          <ApiSpecificationCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Live Active Module - System Architecture */}
        <div className="mb-8">
          <SystemArchitectureCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Live Active Module - Infrastructure Recommendation */}
        <div className="mb-8">
          <InfrastructureCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Live Active Module - Architecture Review Engine */}
        <div className="mb-8">
          <ArchitectureReviewCard projectId={projectId} architectureId={architectureId} />
        </div>

        {/* Placeholder Grid for Future Phases */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">Architecture Components</h2>
          <p className="text-sm text-gray-500">The following sections will be populated by AI generation engines in upcoming phases.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((section, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-dashed border-gray-300 p-8 flex flex-col items-center justify-center text-center opacity-70 hover:opacity-100 transition-opacity">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 mb-4">
                {section.icon}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{section.title}</h3>
              <p className="text-sm text-gray-500 mb-6">{section.desc}</p>
              <div className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold border border-indigo-100">
                Coming in Future Phases
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
