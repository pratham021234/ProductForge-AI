import Link from 'next/link';
import { ArrowRight, CheckCircle2, Cpu, FileBarChart, FolderKanban, Layers, Search } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';

const CAPABILITIES = [
  {
    title: 'Market & Idea Validation',
    description: 'Evaluate market sizing, customer demand signals, and competitive risks before writing code.',
    icon: Search,
  },
  {
    title: 'Customer & Competitor Intelligence',
    description: 'Synthesize ICP profiles, JTBD frameworks, positioning, pricing benchmarks, and market gaps.',
    icon: Layers,
  },
  {
    title: 'MVP Planning & PRDs',
    description: 'Prioritize features cleanly with RICE/ICE/MoSCoW frameworks and compile structured PRDs.',
    icon: FolderKanban,
  },
  {
    title: 'System Architecture & Roadmaps',
    description: 'Produce database schemas, API blueprints, sprint milestones, and cost forecasts per project.',
    icon: Cpu,
  },
  {
    title: 'Executive Dossiers & Exports',
    description: 'Compile versioned stakeholder reports with token-gated sharing links and auditability.',
    icon: FileBarChart,
  },
  {
    title: 'Multi-Tenant Workspace Isolation',
    description: 'Organization-level RBAC, project ownership controls, and session security built in.',
    icon: CheckCircle2,
  },
];

export default function HomePage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center rounded-md border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-300">
            Product Operating System for Founders &amp; Product Teams
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Your AI Product Team.{' '}
            <span className="text-blue-600 dark:text-blue-400">From Idea to Launch.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
            ProductForge AI unifies market validation, customer research, MVP scoping, technical architecture, roadmaps, and executive reporting inside one multi-tenant workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              <span>Create workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Open Command Center
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3 shadow-sm"
              >
                <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">{cap.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{cap.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
