import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';

const STAGES = [
  { stage: '01 · Discovery', title: 'Idea Validation & Competitive Landscape', detail: 'Assess market viability, competitor differentiation, pricing tiers, and strategic positioning.' },
  { stage: '02 · Customer Intelligence', title: 'Personas, ICPs & Journey Mapping', detail: 'Structure target buyer personas, jobs-to-be-done, and friction-mapped customer journeys.' },
  { stage: '03 · Product Planning', title: 'Feature Extraction, Prioritization & PRDs', detail: 'Score features cleanly, define MVP scope boundaries, and maintain living PRD artifacts.' },
  { stage: '04 · Engineering & Launch', title: 'Architecture, Roadmaps, Costs & Forecasts', detail: 'Align delivery sprints, system blueprints, operational costs, ML risk predictions, and investor reports.' },
];

export default function ProductPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="space-y-4 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Platform Overview
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
            One operating system across the entire product lifecycle
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Every workspace connects research, strategy, engineering design, and launch execution to shared project context.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STAGES.map((item) => (
            <div key={item.stage} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2 shadow-sm">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">{item.stage}</div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{item.detail}</p>
            </div>
          ))}
        </div>

        <div>
          <Link href="/auth/register" className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Start a workspace
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
