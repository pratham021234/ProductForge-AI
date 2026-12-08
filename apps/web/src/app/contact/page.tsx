import Link from 'next/link';
import { Mail, BookOpen, Shield } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Help &amp; Support
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Support &amp; workspace assistance
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Need help with organization access, authentication recovery, or workspace setup? Use the self-service workflows below or reach your platform administrator.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 shadow-sm">
            <Shield className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Account Recovery</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">Reset a forgotten password or request a fresh verification token.</p>
            <Link href="/auth/forgot-password" className="text-xs font-medium text-blue-600 hover:underline inline-block pt-1">
              Reset password &rarr;
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 shadow-sm">
            <Mail className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Email Verification</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">Resend your verification token or verify an existing activation token.</p>
            <Link href="/auth/verify-email" className="text-xs font-medium text-blue-600 hover:underline inline-block pt-1">
              Verify email &rarr;
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2 shadow-sm">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Platform Overview</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">Explore supported product discovery, planning, and engineering stages.</p>
            <Link href="/product" className="text-xs font-medium text-blue-600 hover:underline inline-block pt-1">
              View product guide &rarr;
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
