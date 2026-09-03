'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useProject } from '@/hooks/useProjects';
import PredictionCard from '@/components/predictions/PredictionCard';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { data: project, isLoading } = useProject(id as string);

  if (isLoading) return <div className="p-8">Loading project details...</div>;
  if (!project) return <div className="p-8">Project not found.</div>;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
          <p className="mt-2 text-sm text-gray-500">{project.description}</p>
        </div>
        <Link href={`/dashboard/projects/${id}/edit`} className="bg-white text-gray-900 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 font-medium shadow-sm">
          Edit Project
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white shadow rounded-lg p-6 border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Overview</h3>
          <dl className="space-y-4">
            <div><dt className="text-sm font-medium text-gray-500">Industry</dt><dd className="mt-1 text-sm text-gray-900">{project.industry}</dd></div>
            <div><dt className="text-sm font-medium text-gray-500">Country</dt><dd className="mt-1 text-sm text-gray-900">{project.country}</dd></div>
            <div><dt className="text-sm font-medium text-gray-500">Target Market</dt><dd className="mt-1 text-sm text-gray-900">{project.target_market}</dd></div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Status</dt>
              <dd className="mt-1 text-sm text-gray-900">
                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                  {project.status}
                </span>
                {project.is_archived && <span className="ml-2 inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-600/10">Archived</span>}
              </dd>
            </div>
          </dl>
        </div>

        {/* Prediction Integration Card */}
        <div className="md:col-span-2">
          <PredictionCard projectId={id as string} />
        </div>
      </div>
        
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link href={`/dashboard/projects/${id}/validation`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Idea Validation</span>
            <span className="text-xs text-gray-500">Analyze market potential</span>
          </Link>
          <Link href={`/dashboard/projects/${id}/competitors`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Competitors</span>
            <span className="text-xs text-gray-500">Discover and analyze competitors</span>
          </Link>
          <Link href={`/dashboard/projects/${id}/pricing`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Pricing Intelligence</span>
            <span className="text-xs text-gray-500">Benchmark market pricing</span>
          </Link>
          <Link href={`/dashboard/projects/${id}/market-gaps`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Market Gaps</span>
            <span className="text-xs text-gray-500">Uncover strategic opportunities</span>
          </Link>
          <Link href={`/dashboard/projects/${id}/positioning`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Competitive Positioning</span>
            <span className="text-xs text-gray-500">Go-to-market strategic messaging</span>
          </Link>
          
          <Link href={`/dashboard/projects/${id}/research`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Customer Research</span>
            <span className="text-xs text-gray-500">Personas, JTBD & User Journeys</span>
          </Link>
          
          <Link href={`/dashboard/projects/${id}/reports`} className="bg-white border border-gray-200 hover:border-indigo-500 rounded-lg p-6 flex flex-col transition-colors shadow-sm cursor-pointer group">
            <span className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-indigo-600">Report Center</span>
            <span className="text-xs text-gray-500">Comprehensive project reports</span>
          </Link>

          {["MVP", "Roadmap", "Architecture", "Cost Estimation"].map(mod => (
            <div key={mod} className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center opacity-75">
              <span className="text-sm font-medium text-gray-600 mb-2">{mod}</span>
              <span className="text-xs text-gray-400">Coming Soon</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
