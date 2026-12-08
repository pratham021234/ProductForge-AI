# ProductForge AI — API Client Architecture (Phase 2)

## 1. Canonical Client (`src/lib/api.ts`)

- Single Axios instance (`api`) configured with:
  - `baseURL`: `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'`
  - `withCredentials: true` (cookie-backed `/auth/refresh` and `/auth/logout`)
  - Request interceptor injecting `Authorization: Bearer <accessToken>` and `X-Organization-ID: <activeWorkspaceId>`
  - Response interceptor performing single-flight cookie refresh on `401`
  - Helpers: `API_URL`, `API_ORIGIN`, `resolveApiAssetUrl`, `getApiErrorMessage`, `restoreSession`, `refreshAccessToken`, `clearClientSession`, `registerQueryClient`
- Compatibility re-exports: `src/lib/api-client.ts` and `src/lib/api/client.ts` re-export the same `api` singleton (no duplicate Axios instances).

## 2. Eliminated Competing Transports & Raw `fetch()` Calls

All feature hooks, pages, and components were migrated onto `api` + `@tanstack/react-query`:
- **Removed raw `fetch()` & hardcoded `localhost:8000` / `localStorage.getItem('token')`**:
  - `src/app/share/[token]/page.tsx`
  - `src/app/dashboard/predictions/page.tsx` (also removed fake mock seeding & `Math.random()` fallback)
  - `src/app/settings/profile/page.tsx` (uses `resolveApiAssetUrl`)
  - `src/components/predictions/PredictionCard.tsx`
  - `src/components/reports/ReportHeader.tsx` & `ShareDialog.tsx`
  - `src/features/{journey_mapping,jtbd,mvp,mvp-scope,prd,prioritization,release-planning,research_intelligence,module5-features,module5-mvp,module5-mvp-scope,module5-prd,module5-prioritization}/api/index.ts`
  - `src/features/research_intelligence/components/ExportMenu.tsx`
  - `src/features/module6-architecture/components/report/ExportDropdown.tsx`
  - `src/features/architecture/api/index.ts` (fixed `/research/architecture` typo -> `/research/architect`)
- **Retired `swr` Usage**: Migrated `src/features/module5-reporting/api/index.ts` and `src/features/module6-architecture/api/index.ts` from `swr` / `swr/mutation` to `@tanstack/react-query` while keeping `{ trigger, isMutating, mutate }` compatibility aliases for existing child components.
