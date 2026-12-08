import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import axios from 'axios';

const mockReplace = vi.fn();
const mockRouter = { push: vi.fn(), replace: mockReplace, back: vi.fn() };
let mockPathname = '/dashboard';

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => mockPathname,
}));

import { AppProviders } from '@/providers/AppProviders';
import { AppShell } from '@/components/layout/AppShell';
import { AuthGuard } from '@/components/AuthGuard';
import { LegacyRedirect } from '@/components/routing/LegacyRedirect';
import { getNavigationSections } from '@/lib/navigation';
import { api, clearClientSession } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import GlobalCompetitorsDashboard from '@/app/dashboard/competitors/page';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

describe('Phase 2 Navigation, Shell & Application Guards', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockReplace.mockReset();
    mockPathname = '/dashboard';
    clearClientSession();
  });

  it('produces valid canonical sidebar routes without legacy 404 or default-project-id targets', () => {
    const sections = getNavigationSections({
      activeProjectId: 'proj-42',
      activeWorkspaceId: 'org-9',
      isPlatformAdmin: false,
    });
    const allHrefs = sections.flatMap((s) => s.items.map((i) => i.href));

    expect(allHrefs).toContain('/dashboard');
    expect(allHrefs).toContain('/dashboard/projects');
    expect(allHrefs).toContain('/dashboard/projects/proj-42/research');
    expect(allHrefs).toContain('/dashboard/projects/proj-42/planning');
    expect(allHrefs).toContain('/dashboard/projects/proj-42/architecture');
    expect(allHrefs).toContain('/dashboard/projects/proj-42/roadmap');
    expect(allHrefs).toContain('/dashboard/projects/proj-42/reports');
    expect(allHrefs).toContain('/dashboard/projects/proj-42/workflow');
    expect(allHrefs).toContain('/organizations/org-9/settings');
    expect(allHrefs).toContain('/settings/profile');
    expect(allHrefs).toContain('/contact');

    // Role-aware: non-admin must not see /admin
    expect(allHrefs.some((h) => h.startsWith('/admin'))).toBe(false);

    // Dead Phase 0 links must never appear
    for (const dead of [
      '/dashboard/research',
      '/dashboard/personas',
      '/dashboard/roadmaps',
      '/dashboard/architecture',
      '/dashboard/reports',
      '/settings/organization',
      'default-project-id',
    ]) {
      expect(allHrefs.some((h) => h.includes(dead))).toBe(false);
    }

    const adminSections = getNavigationSections({
      activeProjectId: null,
      activeWorkspaceId: 'org-9',
      isPlatformAdmin: true,
    });
    expect(
      adminSections.flatMap((s) => s.items.map((i) => i.href))
    ).toContain('/admin/tenants');
  });

  it('redirects unauthenticated requests in AuthGuard while preserving destination', async () => {
    mockPathname = '/dashboard/projects/abc/validation';
    vi.spyOn(axios, 'post').mockRejectedValueOnce(new Error('No session cookie'));

    render(
      <AuthGuard>
        <div>Protected Body</div>
      </AuthGuard>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        expect.stringMatching(/^\/auth\/login\?next=.*validation/)
      );
    });
    expect(screen.queryByText('Protected Body')).not.toBeInTheDocument();
  });

  it('mounts AppProviders once with single #main-content landmark and accessible controls', async () => {
    useAuthStore.getState().setAuth(
      { id: 'u1', email: 'founder@acme.io', first_name: 'Ada', last_name: 'Lovelace', is_verified: true },
      'valid-token'
    );
    vi.spyOn(api, 'get').mockImplementation(async (url: string) => {
      if (url.startsWith('/organizations')) {
        return { data: [{ id: 'org-1', name: 'Acme', slug: 'acme', logo_url: null, owner_id: 'u1' }] } as any;
      }
      if (url.startsWith('/projects')) {
        return { data: { items: [], total: 0, page: 1, size: 20, pages: 0 } } as any;
      }
      return { data: {} } as any;
    });

    const { container } = render(
      <AppProviders>
        <AppShell>
          <h1>Workspace Body</h1>
        </AppShell>
      </AppProviders>
    );

    await waitFor(() => {
      expect(screen.getByText('Workspace Body')).toBeInTheDocument();
    });

    // Exactly one #main-content landmark
    expect(container.querySelectorAll('#main-content')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content'
    );

    // Open mobile navigation drawer and close with Escape
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /open mobile navigation/i }));
    expect(screen.getByRole('dialog', { name: /mobile navigation/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
  });

  it('renders GlobalCompetitorsDashboard with paginated projects items without crashing', async () => {
    useAuthStore.getState().setAuth(
      { id: 'u1', email: 'a@b.com', first_name: 'A', last_name: 'B', is_verified: true },
      'valid-token'
    );
    vi.spyOn(api, 'get').mockResolvedValue({
      data: {
        items: [{ id: 'p-1', name: 'Project Alpha', description: 'AI SaaS' }],
        total: 1,
        page: 1,
        size: 20,
        pages: 1,
      },
    } as any);

    const { useWorkspaceStore } = await import('@/stores/workspace');
    useWorkspaceStore.getState().setOrganizations([
      { id: 'org-1', name: 'Acme', slug: 'acme', logo_url: null, owner_id: 'u1' },
    ]);

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <GlobalCompetitorsDashboard />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    });
  });

  it('preserves query parameters during legacy route redirects', async () => {
    window.history.replaceState({}, '', '/architecture/proj-77?view=full');
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <LegacyRedirect
          targetPath="/dashboard/projects/proj-77/architecture"
          defaultQuery={{ tab: 'schema' }}
        />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        '/dashboard/projects/proj-77/architecture?view=full&tab=schema'
      );
    });
  });
});
