'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useProject } from '@/hooks/useProjects';
import PredictionCard from '@/components/predictions/PredictionCard';

const LIFECYCLE_MODULES = [
  { name: 'Idea Validation', path: '/validation', desc: 'Analyze market potential and demand signals' },
  { name: 'Competitor Intelligence', path: '/competitors', desc: 'Discover competitors, pricing & market gaps' },
  { name: 'Customer Research', path: '/research', desc: 'Personas, ICPs, JTBD & user journeys' },
  { name: 'MVP Planning Studio', path: '/planning', desc: 'Feature extraction, prioritization, scope & PRDs' },
  { name: 'System Architecture', path: '/architecture', desc: 'Tech stack, DB schemas, ER diagrams & APIs' },
  { name: 'Delivery Roadmap', path: '/roadmap', desc: 'Quarters, sprints, releases & milestones' },
  { name: 'Cost Estimation', path: '/costs', desc: 'Cloud infrastructure, AI & team projections' },
  { name: 'ML Predictions', path: '/predictions', desc: 'Startup risk & success probability forecasting' },
  { name: 'Report Center', path: '/reports', desc: 'Executive dossiers, versions & stakeholder sharing' },
  { name: 'AI Workflows', path: '/workflow', desc: 'Multi-agent orchestration & human checkpoints' },
  { name: 'Knowledge Base', path: '/knowledge', desc: 'Project documents, search & RAG Q&A' },
];

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const projectId = String(id || '');
  const { data: project, isLoading } = useProject(projectId);

  if (isLoading) return <div className="p-8 text-sm text-slate-500">Loading project details...</div>;
  if (!project) return <div className="p-8 text-sm text-slate-500">Project not found.</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {project.name}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{project.description}</p>
        </div>
        <Link
          href={`/dashboard/projects/${projectId}/edit`}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm shrink-0"
        >
          Edit Project
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 shadow-sm rounded-xl p-6 border border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
            Overview
          </h2>
          <dl className="space-y-4">
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Industry</dt>
              <dd className="mt-1 text-sm text-slate-900 dark:text-white">{project.industry}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Country</dt>
              <dd className="mt-1 text-sm text-slate-900 dark:text-white">{project.country}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Market</dt>
              <dd className="mt-1 text-sm text-slate-900 dark:text-white">{project.target_market}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Status</dt>
              <dd className="mt-1 text-sm flex items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {project.status}
                </span>
                {project.is_archived && (
                  <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                    Archived
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        <div className="md:col-span-2">
          <PredictionCard projectId={projectId} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Product Lifecycle Workspaces</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LIFECYCLE_MODULES.map((mod) => (
            <Link
              key={mod.path}
              href={`/dashboard/projects/${projectId}${mod.path}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-5 flex flex-col transition-colors shadow-sm group"
            >
              <span className="text-sm font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {mod.name}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{mod.desc}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
