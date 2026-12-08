import Link from 'next/link';
import { PublicShell } from '@/components/layout/PublicShell';

export default function PricingPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Plans &amp; Billing
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Workspace billing is coming in a future release
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Commercial subscription checkout, Stripe customer portal, and metered AI credit ledgers are planned for Phase 5. During this stabilization phase, teams can sign up and test workspaces without billing gates.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Ready to explore ProductForge AI?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">Create an account and set up your organization workspace.</p>
          </div>
          <Link href="/auth/register" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 shrink-0">
            Create account
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
