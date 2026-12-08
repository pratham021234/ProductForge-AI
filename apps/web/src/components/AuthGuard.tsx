'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { restoreSession } from '../lib/api';
import { useAuthStore } from '../stores/auth';

export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const [status, setStatus] = useState<'checking' | 'authorized' | 'redirecting'>(
    accessToken && user ? 'authorized' : 'checking'
  );
  const redirectTriggeredRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function verifyAuth() {
      if (accessToken && user) {
        redirectTriggeredRef.current = false;
        if (active) setStatus('authorized');
        return;
      }

      if (redirectTriggeredRef.current) {
        return;
      }

      if (active) setStatus('checking');
      const ok = await restoreSession();
      if (!active) return;

      if (ok) {
        redirectTriggeredRef.current = false;
        setStatus('authorized');
      } else {
        redirectTriggeredRef.current = true;
        setStatus('redirecting');
        const search = typeof window !== 'undefined' ? window.location.search : '';
        const fullPath = `${pathname || '/dashboard'}${search}`;
        router.replace(`/auth/login?next=${encodeURIComponent(fullPath)}`);
      }
    }

    verifyAuth();
    return () => {
      active = false;
    };
  }, [accessToken, user, pathname, router]);

  if (status !== 'authorized') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-3 text-sm font-medium">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
