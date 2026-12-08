import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';

const SOLUTIONS = [
  {
    audience: 'Startup Founders',
    summary: 'Move from an unvalidated concept to investor-ready validation scores, MVP scope, and cost models.',
  },
  {
    audience: 'Product Managers',
    summary: 'Keep personas, competitive matrices, prioritization decisions, and PRDs synchronized across teams.',
  },
  {
    audience: 'Technical Leads',
    summary: 'Translate validated requirements directly into data schemas, API contracts, and delivery roadmaps.',
  },
];

export default function SolutionsPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Solutions
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Built for founders, PMs, and product engineering teams
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SOLUTIONS.map((item) => (
            <div key={item.audience} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2.5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{item.audience}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>

        <div>
          <Link href="/dashboard" className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            Go to Command Center
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
