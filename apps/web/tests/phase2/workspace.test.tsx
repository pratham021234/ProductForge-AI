import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/dashboard',
}));

import { api, clearClientSession } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { useWorkspaceStore } from '@/stores/workspace';
import { useWorkspace } from '@/hooks/useWorkspace';
import OrganizationsPage from '@/app/organizations/page';

function WorkspaceProbe({ onReady }: { onReady?: (ctx: ReturnType<typeof useWorkspace>) => void }) {
  const ws = useWorkspace();
  React.useEffect(() => {
    onReady?.(ws);
  }, [ws, onReady]);

  return (
    <div>
      <span data-testid="active-org">{ws.activeWorkspaceId || 'none'}</span>
      <span data-testid="no-org">{ws.hasNoOrganization ? 'empty' : 'has-orgs'}</span>
      <button type="button" onClick={() => ws.switchWorkspace('org-2')}>
        Switch to Org 2
      </button>
    </div>
  );
}

describe('Phase 2 Workspace Context & Tenant Isolation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    clearClientSession();
    useAuthStore.getState().setAuth(
      { id: 'u1', email: 'a@b.com', first_name: 'Ada', last_name: 'L', is_verified: true },
      'valid-token'
    );
  });

  it('auto-selects initial workspace and clears invalid/revoked workspace selection', () => {
    const store = useWorkspaceStore.getState();
    store.setOrganizations([
      { id: 'org-1', name: 'Org One', slug: 'org-1', logo_url: null, owner_id: 'u1' },
      { id: 'org-2', name: 'Org Two', slug: 'org-2', logo_url: null, owner_id: 'u1' },
    ]);
    expect(useWorkspaceStore.getState().activeWorkspaceId).toBe('org-1');

    // Simulate revoked membership on org-1
    store.setOrganizations([
      { id: 'org-2', name: 'Org Two', slug: 'org-2', logo_url: null, owner_id: 'u1' },
    ]);
    expect(useWorkspaceStore.getState().activeWorkspaceId).toBe('org-2');

    // Simulate all memberships removed (no-organization state)
    store.setOrganizations([]);
    expect(useWorkspaceStore.getState().activeWorkspaceId).toBeNull();
    expect(useWorkspaceStore.getState().hasLoadedOrganizations).toBe(true);
  });

  it('switches workspace, clears tenant-scoped caches, and injects X-Organization-ID header', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    queryClient.setQueryData(['projects', 'org-1', {}], { items: [{ id: 'stale-proj' }] });
    queryClient.setQueryData(['dashboard', 'overview', 'org-1', undefined], { metrics: {} });

    const getSpy = vi.spyOn(api, 'get').mockResolvedValue({
      data: [
        { id: 'org-1', name: 'Alpha', slug: 'alpha', logo_url: null, owner_id: 'u1' },
        { id: 'org-2', name: 'Beta', slug: 'beta', logo_url: null, owner_id: 'u1' },
      ],
    } as any);

    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <WorkspaceProbe />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-org')).toHaveTextContent('org-1');
    });

    await user.click(screen.getByRole('button', { name: /switch to org 2/i }));

    await waitFor(() => {
      expect(screen.getByTestId('active-org')).toHaveTextContent('org-2');
    });
    expect(queryClient.getQueryData(['projects', 'org-1', {}])).toBeUndefined();
    expect(queryClient.getQueryData(['dashboard', 'overview', 'org-1', undefined])).toBeUndefined();

    getSpy.mockRestore();

    // Verify request interceptor injects X-Organization-ID for tenant endpoints and skips /auth/
    const capturedHeaders: Array<Record<string, any>> = [];
    const prevAdapter = api.defaults.adapter;
    api.defaults.adapter = (async (config: any) => {
      capturedHeaders.push({ url: config.url, org: config.headers?.['X-Organization-ID'] });
      return { status: 200, statusText: 'OK', headers: {}, config, data: {} };
    }) as any;

    try {
      await api.get('/projects');
      await api.get('/auth/me');
      expect(capturedHeaders[0]).toEqual({ url: '/projects', org: 'org-2' });
      expect(capturedHeaders[1]).toEqual({ url: '/auth/me', org: undefined });
    } finally {
      api.defaults.adapter = prevAdapter;
    }
  });

  it('renders honest no-organization empty state when user belongs to zero orgs', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.spyOn(api, 'get').mockResolvedValueOnce({ data: [] } as any);

    render(
      <QueryClientProvider client={queryClient}>
        <OrganizationsPage />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/no organizations/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /create organization/i })).toHaveAttribute(
        'href',
        '/organizations/new'
      );
    });
  });
});
