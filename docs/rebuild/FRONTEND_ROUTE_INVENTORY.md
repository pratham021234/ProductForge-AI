# Frontend Route & Architecture Inventory (`apps/web`)

> **Phase 2 Update**: Legacy route fragmentation, raw `fetch()` / `swr` divergence, duplicate `<AppProviders>` / `#main-content`, unmounted `<Toaster />`, broken sidebar/header links, and missing auth/invitation/workspace context flows have been resolved in Phase 2. See [FRONTEND_ARCHITECTURE.md](file:///d:/ProductForge%20AI/docs/rebuild/FRONTEND_ARCHITECTURE.md), [CANONICAL_ROUTE_MAP.md](file:///d:/ProductForge%20AI/docs/rebuild/CANONICAL_ROUTE_MAP.md), [AUTH_UI_IMPLEMENTATION.md](file:///d:/ProductForge%20AI/docs/rebuild/AUTH_UI_IMPLEMENTATION.md), [WORKSPACE_CONTEXT.md](file:///d:/ProductForge%20AI/docs/rebuild/WORKSPACE_CONTEXT.md), and [API_CLIENT_ARCHITECTURE.md](file:///d:/ProductForge%20AI/docs/rebuild/API_CLIENT_ARCHITECTURE.md).

## 1. Architecture & Configuration Summary (Phase 0 Baseline)

- **Framework**: Next.js `14.2.35` (App Router), React `18.2.0`, TypeScript `5.3.3` (`strict: true`), Tailwind CSS `3.4.1`.
- **Server State Duplication**: Both `@tanstack/react-query` (`^5.101.4`) and `swr` (`^2.5.1`) are installed and used across different modules (`module6-architecture` and `module5-reporting` use SWR; most other modules use React Query).
- **Client State Duplication**: Zustand stores are split across `src/store/` (2 files), `src/stores/` (7 files), and 10 per-feature `src/features/*/store/` files.
- **API Transport Fragmentation**:
  - Canonical Axios client `src/lib/api.ts` (re-exported via `src/lib/api-client.ts` and `src/lib/api/client.ts`) uses `NEXT_PUBLIC_API_URL` (`http://localhost:8000/api/v1`) and injects `Authorization: Bearer <token>` from `useAuthStore`.
  - **13 feature API modules + 6 pages/components** bypass `src/lib/api.ts` and call raw `fetch('/api/v1/...')` (hitting `localhost:3000` with 404s since `next.config.js` has no `rewrites()`) or hardcoded `http://localhost:8000/api/v1/...` without auth headers (or reading wrong `localStorage.getItem('token')` key instead of `'auth-storage'`).
- **Workspace Header Missing**: `src/lib/api.ts` never sends an `X-Organization-ID` header. Only `useDashboard.ts` and `useProjects.ts` pass `?organization_id=...`. On first login, `useWorkspaceStore.activeWorkspaceId` remains `null` until manually changed in `<select>`, blocking dashboard/project queries (`enabled: !!activeWorkspaceId`).
- **Shell & Provider Bugs**:
  - `src/app/dashboard/layout.tsx` wraps children in `<AppProviders>` **a second time** (already in `src/app/layout.tsx`), duplicating `QueryClientProvider`, `ThemeProvider`, `NotificationProvider`, `AriaLiveRegion`, `<SkipToContent targetId="main-content" />`, and `id="main-content"`.
  - `src/components/ui/Toaster.tsx` (`sonner`) is **never mounted** anywhere, silently dropping `toast.success`/`toast.error` calls in 11+ files.
- **Tailwind / CSS Mismatches**: `tailwind.config.js` references `var(--background)` and `var(--foreground)` which are undefined in `globals.css` (`--foreground-rgb`, `--background-start-rgb` are defined instead). Several components use Tailwind v4 classes (`shadow-xs`, `shadow-2xs`, `backdrop-blur-xs`, `outline-hidden`) that no-op in Tailwind v3.4.1.
- **Test Setup**: `apps/web/tests/components/swot/SWOTGrid.test.tsx` imports `vitest` and `@testing-library/react`, which are missing from `apps/web/package.json`, and `tsconfig.json` excludes `"tests"`.

---

## 2. Complete App Router Route Inventory (85 Pages, 4 Layouts, 2 Error Boundaries)

### 2.1 Root, Auth & Public Routes
| Route | File (`src/app/...`) | AuthGuard | Data Source / API Integration | Status & Issues |
|---|---|---|---|---|
| `/` | `page.tsx` | Public | Static marketing copy | Working landing page; links to `/auth/login` and `/dashboard`. |
| `/auth/login` | `auth/login/page.tsx` | Public | `useLogin` -> `POST /auth/login`, `GET /auth/me` | Links to `/auth/forgot-password` (**404**) and `/auth/register` (**404** if linked); no register/verify/reset routes exist. |
| `/share/[token]` | `share/[token]/page.tsx` | Public | Raw `fetch('/api/v1/share/${token}')` | Missing `NEXT_PUBLIC_API_URL` base URL (hits Next.js server -> 404). |

### 2.2 Standalone Top-Level Feature Routes (Outside `AuthGuard` & `DashboardLayout`)
| Route | File (`src/app/...`) | AuthGuard | Data Source / API Integration | Status & Issues |
|---|---|---|---|---|
| `/workflows` | `workflows/page.tsx` | **None** | **Hardcoded array** (`default-project-id`) | 100% static mock list; no sidebar/header shell. |
| `/architecture` | `architecture/page.tsx` | **None** | **Hardcoded array** (`default-project-id`) | 100% static mock list. |
| `/architecture/api` | `architecture/api/page.tsx` | **None** | `features/architecture/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on 404/error. |
| `/architecture/diagrams` | `architecture/diagrams/page.tsx` | **None** | `features/architecture/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on 404/error. |
| `/architecture/infrastructure` | `architecture/infrastructure/page.tsx` | **None** | `features/architecture/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on 404/error. |
| `/architecture/schema` | `architecture/schema/page.tsx` | **None** | `features/architecture/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on 404/error. |
| `/architecture/versions` | `architecture/versions/page.tsx` | **None** | `features/architecture/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on 404/error. |
| `/architecture/[id]` | `architecture/[id]/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/architecture/page.tsx` | Duplicate outside `AuthGuard` and `DashboardLayout`. |
| `/costs` | `costs/page.tsx` | **None** | **Hardcoded array** (`default-project-id`) | 100% static mock list. |
| `/costs/breakdown` | `costs/breakdown/page.tsx` | **None** | `features/costs/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/costs/cloud` | `costs/cloud/page.tsx` | **None** | `useCostData('default-project-id')` + hardcoded AWS/GCP/Azure | Ignores fetched cost data and renders static cloud pricing. |
| `/costs/scenarios` | `costs/scenarios/page.tsx` | **None** | `features/costs/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/costs/team` | `costs/team/page.tsx` | **None** | `features/costs/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/costs/versions` | `costs/versions/page.tsx` | **None** | `features/costs/api` with `'default-project-id'` | Clone/Restore buttons only call `toast.success` (no API mutation; no `<Toaster />`). |
| `/costs/[id]` | `costs/[id]/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/costs/page.tsx` | Duplicate outside `AuthGuard`. |
| `/roadmap` | `roadmap/page.tsx` | **None** | **Hardcoded array** (`default-project-id`) | 100% static mock list. |
| `/roadmap/milestones` | `roadmap/milestones/page.tsx` | **None** | `features/roadmap/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/roadmap/releases` | `roadmap/releases/page.tsx` | **None** | `features/roadmap/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/roadmap/sprints` | `roadmap/sprints/page.tsx` | **None** | `features/roadmap/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/roadmap/versions` | `roadmap/versions/page.tsx` | **None** | `features/roadmap/api` with `'default-project-id'` | Hardcoded project ID; infinite spinner on error. |
| `/roadmap/[id]` | `roadmap/[id]/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/roadmap/page.tsx` | Duplicate outside `AuthGuard`. |

### 2.3 Legacy `/project/[id]/*` Routes (Outside `AuthGuard` & `DashboardLayout`)
| Route | File (`src/app/...`) | AuthGuard | Data Source / API Integration | Status & Issues |
|---|---|---|---|---|
| `/project/[id]/architecture` | `project/[id]/architecture/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/architecture/page.tsx` | Duplicate outside `AuthGuard`. |
| `/project/[id]/costs` | `project/[id]/costs/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/costs/page.tsx` | Duplicate outside `AuthGuard`. |
| `/project/[id]/roadmap` | `project/[id]/roadmap/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/roadmap/page.tsx` | Duplicate outside `AuthGuard`. |
| `/project/[id]/mvp` | `project/[id]/mvp/page.tsx` | **None** | Raw `fetch('/api/v1/research/pm/${id}')` | Hits Next.js origin (404), unauthenticated, hits double-prefixed backend path. |
| `/project/[id]/prediction` | `project/[id]/prediction/page.tsx` | **None** | Hardcoded `fetch('http://localhost:8000/api/v1/ml/...')` | Unauthenticated; falls back to hardcoded mock explanation object on error. |
| `/project/[id]/predictions` | `project/[id]/predictions/page.tsx` | **None** | Raw `fetch('/api/v1/predictions/${id}')` | Hits Next.js origin (404), unauthenticated, mismatches backend `/api/v1/api/v1/predictions`. |

### 2.4 Organizations & Settings Routes (Outside `AuthGuard`)
| Route | File (`src/app/...`) | AuthGuard | Data Source / API Integration | Status & Issues |
|---|---|---|---|---|
| `/organizations` | `organizations/page.tsx` | **None** | `useOrganizations` (`GET /organizations`) | No `AuthGuard`, no `DashboardLayout`. |
| `/organizations/create` | `organizations/create/page.tsx` | **None** | `useCreateOrganization` (`POST /organizations`) | No `AuthGuard`. |
| `/organizations/[orgId]/settings` | `organizations/[orgId]/settings/page.tsx` | **None** | `POST /organizations/${orgId}/invite`, etc. | Invite catches errors silently; member "Remove" button has no `onClick`; no invite accept page exists. |
| `/organizations/[orgId]/projects/[projectId]/workflow` | `organizations/[orgId]/projects/[projectId]/workflow/page.tsx` | **None** | Re-exports `dashboard/projects/[id]/workflow/page.tsx` | Duplicate outside `AuthGuard`. |
| `/settings` | `settings/page.tsx` | **None** | Layout `settings/layout.tsx` | Redirects or links to subpages; `SettingsLayout` lacks `AuthGuard`, dark mode, and `onOpenMobileNav`. |
| `/settings/profile` | `settings/profile/page.tsx` | **None** | `GET/PUT /users/me`, `POST /users/avatar` | Hardcodes `http://localhost:8000${profile.avatar_url}` (backend lacks `/static` mount); "Change avatar" button does nothing. |
| `/settings/account` | `settings/account/page.tsx` | **None** | `GET /users/export`, `DELETE /users/account` | Calls `router.push('/login')` after deletion (**404**; login route is `/auth/login`). |
| `/settings/security` | `settings/security/page.tsx` | **None** | `PUT /users/change-password` | Functional against backend; unprotected by `AuthGuard`. |
| `/settings/notifications` | `settings/notifications/page.tsx` | **None** | `PUT /users/notifications` | Persists JSONB prefs only; `ToggleSwitch` missing `aria-labelledby`. |

### 2.5 Dashboard Routes (Protected by `AuthGuard` via `src/app/dashboard/layout.tsx`)
| Route | File (`src/app/dashboard/...`) | Data Source / API Integration | Status & Issues |
|---|---|---|---|
| `/dashboard` | `page.tsx` | `useDashboardData` (`GET /dashboard/*` with `organization_id`) | Real dashboard queries; line 184 hardcodes `"+34% Growth"` badge. |
| `/dashboard/competitors` | `competitors/page.tsx` | `useProjects()` | **Runtime crash bug**: calls `projects?.map(...)` on paginated object `{ items: [...] }`. |
| `/dashboard/predictions` | `predictions/page.tsx` | Hardcoded `http://localhost:8000/api/v1/ml/...` | Seeds mock history on mount; falls back to `Math.random()` mocks on API error. |
| `/dashboard/projects` | `projects/page.tsx` | `useProjects()` | Real DB project list with search/archive filters. |
| `/dashboard/projects/new` | `projects/new/page.tsx` | `useCreateProject()` (`POST /projects`) | Real project creation. |
| `/dashboard/projects/[id]` | `projects/[id]/page.tsx` | `useProject(id)` (`GET /projects/${id}`) | Marks MVP, Roadmap, Architecture, Cost Estimation as **"Coming Soon"** despite existing sub-routes; omits links to Validation, Workflow, PRD, Releases. |
| `/dashboard/projects/[id]/edit` | `projects/[id]/edit/page.tsx` | `useUpdateProject(id)` (`PUT /projects/${id}`) | Real project update. |
| `/dashboard/projects/[id]/validation` | `projects/[id]/validation/page.tsx` | `useIdeaValidation` -> `/projects/${id}/validation*` | Real endpoint; relies on backend (which auto-seeds mock validation if empty or falls back if no Gemini key). |
| `/dashboard/projects/[id]/competitors` | `.../competitors/page.tsx` | `useCompetitors` -> `/projects/${id}/competitor-analysis`, `/generate` | Backend auto-seeds mock competitors; `POST /generate` does not call AI. |
| `/dashboard/projects/[id]/competitors/[competitorId]` | `.../competitors/[competitorId]/page.tsx` | `GET /competitors/${competitorId}` | Calls broken backend `competitor_research.py` endpoint. |
| `/dashboard/projects/[id]/competitors/compare` | `.../competitors/compare/page.tsx` | `GET /projects/${id}/competitors/compare` | Backend returns hardcoded pricing/SWOT strings; ESLint `exhaustive-deps` warning. |
| `/dashboard/projects/[id]/competitors/feature-matrix` | `.../competitors/feature-matrix/page.tsx` | `/projects/${id}/feature-matrix*` | Backend crashes on missing `competitor_repo.get_with_research`. |
| `/dashboard/projects/[id]/competitors/market-gaps` | `.../competitors/market-gaps/page.tsx` | `/projects/${id}/market-gaps*` | Backend crashes on `MarketGap` model mismatch; UI hardcodes `gapScore={87}`. |
| `/dashboard/projects/[id]/competitors/pricing` | `.../competitors/pricing/page.tsx` | `/projects/${id}/pricing*` | Backend falls back to mock pricing if no Gemini key & has `String(100)` type mismatch. |
| `/dashboard/projects/[id]/market-gaps` | `.../market-gaps/page.tsx` | Re-exports `competitors/market-gaps/page.tsx` | Duplicate route. |
| `/dashboard/projects/[id]/pricing` | `.../pricing/page.tsx` | Re-exports `competitors/pricing/page.tsx` | Duplicate route. |
| `/dashboard/projects/[id]/positioning` | `.../positioning/page.tsx` | `/projects/${id}/positioning*` | Real DB + AI agent (mock fallback if no Gemini key). |
| `/dashboard/projects/[id]/research` | `.../research/page.tsx` | `/projects/${id}/customer-research*`, `research_intelligence` | Backend auto-seeds 3 mock personas; UI falls back to 3 hardcoded JTBD items & `"ProductForge"`; ignores `error` state. |
| `/dashboard/projects/[id]/research/compare` | `.../research/compare/page.tsx` | `/projects/${id}/customer-research/compare` | Backend returns hardcoded radar scores & insights. |
| `/dashboard/projects/[id]/research/icp` | `.../research/icp/page.tsx` | `/projects/${id}/customer-research/icp*` | Backend `generate_icp` raises `TypeError` on signature mismatch. |
| `/dashboard/projects/[id]/research/journey` | `.../research/journey/page.tsx` | `features/journey_mapping/api` (raw `fetch('/api/v1/journey/...')`) | Raw relative `fetch` fails against backend + unauthenticated; backend has sync `Session` bug. |
| `/dashboard/projects/[id]/mvp` | `.../mvp/page.tsx` | Re-exports `module5-visualization/page.tsx` | Duplicate route; hits `module5_visualization` (auto-seeds 10 ProductForge features). |
| `/dashboard/projects/[id]/mvp/prioritization` | `.../mvp/prioritization/page.tsx` | `features/prioritization/api` (raw `fetch('/api/v1/prioritization/...')`) | Raw relative `fetch` 404s + unauthenticated; backend sync `Session` bug + dropped tables. |
| `/dashboard/projects/[id]/mvp/scope` | `.../mvp/scope/page.tsx` | `features/mvp-scope/api` (raw `fetch('/api/v1/projects/.../mvp-scope')`) | Raw relative `fetch` 404s + unauthenticated; backend sync `Session` bug + dropped tables. |
| `/dashboard/projects/[id]/prd` | `.../prd/page.tsx` | `features/prd/api` (raw `fetch('/api/v1/projects/.../prd')`) | Raw relative `fetch` 404s + unauthenticated; backend sync `Session` bug + dropped tables. |
| `/dashboard/projects/[id]/releases` | `.../releases/page.tsx` | `features/release-planning/api` (raw `fetch('/api/v1/projects/.../release-plans')`) | Raw relative `fetch` 404s + unauthenticated; backend sync `Session` bug + dropped tables. |
| `/dashboard/projects/[id]/module5-mvp` | `.../module5-mvp/page.tsx` | `features/module5-mvp/api` (raw `fetch`) | Raw relative `fetch` 404s; backend seeds dummy features + sync `Session` bug. |
| `/dashboard/projects/[id]/module5-features` | `.../module5-features/page.tsx` | `features/module5-features/api` (raw `fetch`) | Raw relative `fetch` 404s; backend mocks upstream context + sync `Session` bug. |
| `/dashboard/projects/[id]/module5-prioritization` | `.../module5-prioritization/page.tsx` | `features/module5-prioritization/api` (raw `fetch`) | Raw relative `fetch` 404s; unauthenticated. |
| `/dashboard/projects/[id]/module5-mvp-scope` | `.../module5-mvp-scope/page.tsx` | `features/module5-mvp-scope/api` (raw `fetch`) | Raw relative `fetch` 404s; backend sync `Session` bug. |
| `/dashboard/projects/[id]/module5-prd` | `.../module5-prd/page.tsx` | `features/module5-prd/api` (raw `fetch`) | Raw relative `fetch` 404s; backend sync `Session` bug. |
| `/dashboard/projects/[id]/module5-visualization` | `.../module5-visualization/page.tsx` | `features/module5-visualization/api` (Axios) | Backend auto-seeds 10 hardcoded ProductForge features on GET. |
| `/dashboard/projects/[id]/architecture` | `.../architecture/page.tsx` | `features/architecture/api` -> `/research/architecture/${id}` | **404 on backend**: backend mounts `research_architect` at `/api/v1/api/v1/research/architect` (singular + double prefix) and returns hardcoded mock. |
| `/dashboard/projects/[id]/architecture/[architectureId]` | `.../architecture/[architectureId]/page.tsx` | `features/module6-architecture/api` (SWR + Axios) | Backend `module6_architecture` has `ImportError` (`mvp_generator`), sync `Session` bugs, and tables dropped in migration `4dc9004bd5e7`. |
| `/dashboard/projects/[id]/architecture/[architectureId]/report` | `.../architecture/[architectureId]/report/page.tsx` | `features/module6-architecture/api` (SWR + Axios) | Same `module6_architecture` backend breakage. |
| `/dashboard/projects/[id]/roadmap` | `.../roadmap/page.tsx` | `features/roadmap/api` -> `/research/roadmap/${id}` | Hits double-prefixed backend `/api/v1/api/v1/research/roadmap` (404 from frontend); backend returns hardcoded mock. |
| `/dashboard/projects/[id]/costs` | `.../costs/page.tsx` | `features/costs/api` -> `/costs/${id}` | Hits double-prefixed backend `/api/v1/api/v1/costs` (404 from frontend); backend returns hardcoded mock. |
| `/dashboard/projects/[id]/reports` | `.../reports/page.tsx` | `features/reports/api` + `lib/api/reports.ts` | Real backend reports CRUD; `ReportAnalyticsDashboard` & `ReportActivityTimeline` use hardcoded mock metrics; ignores `error`. |
| `/dashboard/projects/[id]/reports/[reportId]` | `.../reports/[reportId]/page.tsx` | `features/reports/api` + `ReportHeader`/`ShareDialog` | `ReportHeader` & `ShareDialog` use hardcoded `localhost:8000` + `localStorage.getItem('token')` (`Bearer null`). |
| `/dashboard/projects/[id]/workflow` | `.../workflow/page.tsx` | `features/workflows/api` -> `/workflows/projects/${id}` | Backend `workflows.py` is unauthenticated and returns 100% hardcoded fake 9-node telemetry. |

---

## 3. Navigation Dead Links & UX/Accessibility Defects

1. **Broken `Sidebar.tsx` (6/9 links 404) & `MobileNavSheet.tsx` (6/10 links 404)**:
   - `/dashboard/research`, `/dashboard/personas`, `/dashboard/roadmaps`, `/dashboard/architecture`, `/dashboard/reports`, `/settings/organization` all have **no matching `page.tsx`**.
2. **`CommandMenu.tsx` Dead Link**: `"Organization Settings"` -> `/settings/organization` (**404**). Also lacks Escape key and focus trap.
3. **`QuickActionsPanel.tsx` Defects**:
   - `generate_cost` navigates to `/reports` instead of `/costs`.
   - When no `projectId` is selected, falls back to `/dashboard/projects/new/{validation,reports,...}`, colliding with `[id]` route.
4. **`Header.tsx` Defects**:
   - Static notification dot + hardcoded toast `"All 9 agents are operational and synchronized."`.
   - No logout button or user profile menu.
5. **Accessibility Gaps**:
   - Duplicate `id="main-content"` and duplicate `<SkipToContent>` inside `/dashboard/*`.
   - `useAnnounce` (`AriaLiveRegion`) is never called anywhere.
   - `MobileNavSheet` backdrop/close button lack `aria-label` and Escape key handling.
   - `NotificationsPage` `ToggleSwitch` omits `aria-labelledby`.
