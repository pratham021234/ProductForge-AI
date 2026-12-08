# ProductForge AI — Unified Workspace Context (Phase 2)

## 1. Architecture (`src/stores/workspace.ts` & `src/hooks/useWorkspace.ts`)

- **Organization Discovery**: `useOrganizations()` fetches `GET /api/v1/organizations` once authenticated (`enabled: !!accessToken`).
- **Validated Auto-Selection**: `useWorkspaceStore.setOrganizations(orgs)` validates persisted `activeWorkspaceId` against actual returned memberships:
  - First login / missing ID -> automatically selects `orgs[0].id`.
  - Revoked membership or deleted organization -> falls back to `orgs[0].id` or `null` if `orgs.length === 0`.
- **Single-Tenant Switch & Cache Hygiene**: `useWorkspace().switchWorkspace(orgId)` updates `activeWorkspaceId` and clears all tenant-scoped React Query caches (`projects`, `project`, `dashboard`, `members`, `organization`, `validation`, `competitors`, `planning`, `architecture`, `roadmap`, `costs`, `reports`, `workflow`, `knowledge`, etc.) so cross-tenant data never appears after switching workspaces.
- **Zero-Organization Experience**: `NoOrganizationBanner` inside `AppShell` and `OrganizationsPage` present a clear onboarding prompt to `/organizations/new` whenever `hasLoadedOrganizations && organizations.length === 0`.

## 2. Backend Enforcement Synergy

- `src/lib/api.ts` injects `X-Organization-ID: <activeWorkspaceId>` on authenticated tenant API requests (excluding `/auth/*` and `/share/*`).
- All authorization remains enforced server-side by Phase 1's `require_project_access` and `get_membership`; client workspace state serves purely for active UX scoping and cache partitioning.
