import { PublicShell } from '@/components/layout/PublicShell';

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          About ProductForge AI
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Structured product execution from validation through launch
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          ProductForge AI combines multi-tenant workspace governance with specialized AI workflows covering market discovery, customer research, MVP scoping, architecture planning, and executive reporting.
        </p>
      </section>
    </PublicShell>
  );
}
