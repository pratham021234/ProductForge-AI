# ProductForge AI — Frontend Architecture (Phase 2)

> **Phase 2 Status**: Implemented canonical application shell, unified API transport, cookie-backed single-flight auth refresh, workspace context, canonical route structure, legacy redirects, and Vitest component/integration tests.

---

## 1. Application Structure (`apps/web/src/`)

| Layer | Canonical Location | Responsibility |
|---|---|---|
| **App Router** | `src/app/` | Public marketing, Auth flows, Invitations, Stakeholder shares, Protected Workspace, Organizations, User Settings, Admin |
| **Root Providers** | `src/providers/AppProviders.tsx` | Mounts `QueryClientProvider`, `ThemeProvider`, `AriaLiveRegion`, `NotificationProvider`, `SkipToContent`, and global `Toaster` **once** in `src/app/layout.tsx` |
| **Application Shell** | `src/components/layout/AppShell.tsx` | Single `AuthGuard`, `CommandMenu`, `MobileNavSheet`, collapsible `Sidebar`, `Header`, single `#main-content` landmark, `ErrorBoundary`, and no-organization onboarding banner |
| **Navigation Map** | `src/lib/navigation.ts` | Single source of truth for Sidebar, MobileNavSheet, active-route matching, and role-aware admin link visibility |
| **API Transport** | `src/lib/api.ts` | Canonical Axios instance (`withCredentials: true`), `Bearer` + `X-Organization-ID` request injection, single-flight `/auth/refresh`, and `getApiErrorMessage` normalizer |
| **Stores (Client State)** | `src/stores/` | `auth.ts` (in-memory access token & user), `workspace.ts` (active org persistence + org list validation), `ui.ts` (sidebar collapse, command menu), `dashboard.ts`, `competitors.ts` |
| **Server State Hooks** | `src/hooks/` & `src/features/*/api/` | Standardized `@tanstack/react-query` queries and mutations across all modules (`swr` usage eliminated) |

---

## 2. State Management Boundaries

- **Server State**: Managed via `@tanstack/react-query` (`useOrganizations`, `useProjects`, `useDashboardData`, `useProfile`, feature hooks under `src/features/*/api/`).
- **Client UI State**: Managed via Zustand stores under `src/stores/` (`auth`, `workspace`, `ui`, `dashboard`, `competitors`, `architecture-store`, `cost-store`, `report-store`, `workflow-store`). Legacy `src/store/{useDashboardStore,useCompetitorStore}.ts` files act purely as backward-compatible re-exports.
- **No Duplicate Providers**: Removed the duplicate `<AppProviders>` wrapper and duplicate `id="main-content"` from `src/app/dashboard/layout.tsx`; `AppShell` renders the single `<main id="main-content">` landmark for authenticated workspaces and `PublicShell` / `AuthShell` render it on public routes.

---

## 3. UI & Accessibility Foundation

- Standardized Tailwind tokens in `src/app/globals.css` and `tailwind.config.js` (`--background`, `--foreground`, dark mode class strategy).
- Fixed Tailwind v4 class mismatches (`focus:outline-hidden` -> `focus:outline-none`, `backdrop-blur-xs` -> `backdrop-blur-sm`, `shadow-xs` -> `shadow-sm`).
- Added keyboard Escape handling in `CommandMenu` and `MobileNavSheet`, `aria-label` attributes on drawer buttons and inputs, and `aria-labelledby`/`aria-describedby` on `NotificationsPage` switches.
