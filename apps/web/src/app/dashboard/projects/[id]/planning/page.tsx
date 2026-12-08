'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Calendar, CheckSquare, FileText, Layers, ListChecks, Sparkles } from 'lucide-react';
import { useProject } from '@/hooks/useProjects';

export default function ProjectPlanningStudioPage() {
  const params = useParams();
  const projectId = String(params?.id || '');
  const { data: project } = useProject(projectId);

  const workspaces = [
    {
      title: 'MVP Strategy & Analytics',
      description: 'Unified MoSCoW drag-and-drop board, dependency timeline, and prioritization analytics.',
      href: `/dashboard/projects/${projectId}/module5-visualization`,
      legacyHref: `/dashboard/projects/${projectId}/mvp`,
      icon: Sparkles,
    },
    {
      title: 'Feature Extraction',
      description: 'Review and extract product capabilities derived from validation and research insights.',
      href: `/dashboard/projects/${projectId}/module5-features`,
      icon: Layers,
    },
    {
      title: 'RICE / ICE Prioritization',
      description: 'Score candidate features across Reach, Impact, Confidence, Effort, and MoSCoW tiers.',
      href: `/dashboard/projects/${projectId}/module5-prioritization`,
      icon: ListChecks,
    },
    {
      title: 'MVP Scope Builder',
      description: 'Decide v1 launch inclusions vs post-MVP backlog deferrals and export scope decisions.',
      href: `/dashboard/projects/${projectId}/module5-mvp-scope`,
      icon: CheckSquare,
    },
    {
      title: 'PRD Documents',
      description: 'Generate and iterate on detailed feature PRDs, user stories, and acceptance criteria.',
      href: `/dashboard/projects/${projectId}/module5-prd`,
      icon: FileText,
    },
    {
      title: 'Release Planning',
      description: 'Organize prioritized scope into structured releases and milestone schedules.',
      href: `/dashboard/projects/${projectId}/releases`,
      icon: Calendar,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href={`/dashboard/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {project?.name || 'Project'}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Product Planning Studio
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Canonical planning hub connecting feature extraction, scoring, MVP scope, PRDs, and releases.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {workspaces.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:border-blue-500 transition-colors space-y-3"
            >
              <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {item.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
