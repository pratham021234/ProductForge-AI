# Target Canonical SaaS Architecture (`ProductForge AI`)

> **Product Vision**: *ProductForge AI — Your AI Product Team. From Idea to Launch.*  
> **Migration Principle**: Consolidate onto canonical domains **incrementally** via adapters and route redirects—never delete existing implementations until data migration and parity tests pass.

---

## 1. Canonical Frontend Route & Navigation Architecture (`apps/web`)

### 1.1 Route Structure
1. **Public & Auth Routes**:
   - `/` — Marketing landing & pricing overview
   - `/auth/login`, `/auth/register`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password`
   - `/invitations/[token]` — Accept/decline organization invitation
   - `/share/[token]` — Token-gated, expiry-enforced public report viewer
2. **Global Workspace Shell (Protected by single `AuthGuard` + single `RootProviders`, no nested `AppProviders`)**:
   - `/dashboard` — Organization executive overview (KPIs, recent projects, AI credit usage, recent activity)
   - `/dashboard/projects` — Project directory + `/dashboard/projects/new`
   - `/dashboard/projects/[id]` — Canonical Project Workspace Overview (lifecycle stage progress, quick actions, health score)
   - **Project Lifecycle Tabs** (all project-scoped, zero `'default-project-id'`):
     - `/dashboard/projects/[id]/validation` — Idea Validation & Market Sizing
     - `/dashboard/projects/[id]/competitors` (+ `/feature-matrix`, `/pricing`, `/market-gaps`, `/swot`, `/positioning`) — Competitor & Market Intelligence
     - `/dashboard/projects/[id]/research` (+ `/personas`, `/icp`, `/jtbd`, `/journey`) — Customer Research
     - `/dashboard/projects/[id]/planning` (+ `/features`, `/prioritization`, `/mvp-scope`, `/prd`) — Canonical Planning Studio (unifying `module5_*` + `prd`)
     - `/dashboard/projects/[id]/architecture` (+ `/[architectureId]`) — Canonical Architecture Studio (unifying `module6_architecture` + `research_architect`)
     - `/dashboard/projects/[id]/roadmap` (+ `/sprints`, `/releases`, `/milestones`) — Canonical Roadmap & Delivery
     - `/dashboard/projects/[id]/costs` — Cloud, AI Token & Runway Estimator
     - `/dashboard/projects/[id]/predictions` — ML Success & Risk Predictions + Explainability
     - `/dashboard/projects/[id]/reports` (+ `/[reportId]`) — Executive Report Studio & Exports
     - `/dashboard/projects/[id]/workflow` — Live LangGraph Agent Orchestration & Approvals
     - `/dashboard/projects/[id]/knowledge` — Project Knowledge Base & RAG Chat
   - **Organization & Account Routes (Protected)**:
     - `/organizations` & `/organizations/new`
     - `/organizations/[orgId]/settings` (+ `/members`, `/billing`, `/api-keys`, `/webhooks`, `/audit-logs`)
     - `/settings` (`/profile`, `/account`, `/security`, `/notifications`)
   - **Platform Admin (Protected by `platform_role === 'superadmin'`)**:
     - `/admin` (`/tenants`, `/usage`, `/models`, `/jobs`)
3. **Legacy Route Compatibility**:
   - `/architecture/*`, `/costs/*`, `/roadmap/*`, `/workflows`, `/project/[id]/*`, and `/dashboard/projects/[id]/module5-*` remain temporarily as Next.js redirects to their canonical `/dashboard/projects/[id]/*` targets (resolving active workspace/project context) before final deprecation.
4. **Frontend Transport & State Standards**:
   - Single HTTP client (`src/lib/api.ts`) injecting `Authorization: Bearer` and `X-Organization-ID`; zero raw relative `fetch('/api/v1/...')`.
   - Standardize on `@tanstack/react-query` for all server state (retire `swr` after migrating `module6-architecture` & `module5-reporting`).
   - Standardize Zustand stores under `src/stores/` only; mount `<Toaster />` once in `AppProviders`.

---

## 2. Backend Domain Boundaries (`apps/api`)

Organize FastAPI into explicit, async-only domain packages under `/api/v1` (fixing all double `/api/v1/api/v1` mounts):

1. **`identity` (`/auth`, `/users`)**: Registration, email verification, login, refresh token rotation, logout/session revocation, password reset, user profile/avatar/preferences.
2. **`tenancy` (`/organizations`, `/memberships`, `/invitations`)**: Org CRUD, RBAC (`owner`, `admin`, `member`, `viewer`), member management, email invitations.
3. **`projects` (`/projects`)**: Project lifecycle, archival, soft-delete, duplication, workspace context.
4. **`discovery` (`/projects/{id}/validation`, `/competitors`, `/swot`, `/positioning`, `/pricing`, `/research`)**: Validation, competitor discovery/matrix/pricing/SWOT/positioning, customer research (personas, ICP, JTBD, journeys, insights).
5. **`planning` (`/projects/{id}/planning/*`)**: Canonical feature extraction, RICE/ICE/MoSCoW prioritization, MVP scope, PRD documents & versioning, roadmap/sprints/releases.
6. **`architecture` (`/projects/{id}/architectures/*`)**: Canonical system architecture, tech stack, SQL schema, ER diagrams, OpenAPI spec, infra topology, architecture review.
7. **`intelligence` (`/projects/{id}/costs`, `/predictions`, `/ml`, `/knowledge`)**: Financial/runway estimation, tenant-scoped ML inference/explainability (with admin-governed base models), Qdrant RAG knowledge base.
8. **`reporting` (`/projects/{id}/reports`, `/share/{token}`)**: Executive report aggregation, AI synthesis, versioning, PDF/MD/JSON export, expiry-checked public shares.
9. **`orchestration` (`/projects/{id}/workflows`)**: Durable LangGraph pipeline execution, human-in-the-loop checkpoints, background jobs, real-time telemetry.
10. **`billing` (`/billing`, `/usage`, `/api-keys`, `/webhooks`, `/admin`)**: SaaS subscriptions, Stripe webhooks, AI credit ledger, usage metering, tenant API keys, outbound webhooks, platform admin.

**Strict Layer Rules**:
- Every router, service, and repository uses `AsyncSession` exclusively (zero sync `Session` or `.query()`).
- Routers only validate input, enforce `Depends(require_project_access(...))` + `Depends(require_credit_quota(...))`, and delegate to services.

---

## 3. Data Ownership & Multi-Tenancy Model

1. **Tenant Isolation Hierarchy**:
   - Every tenant-owned root and domain table MUST carry `organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE` (indexed), plus `project_id UUID REFERENCES projects(id) ON DELETE CASCADE` where project-scoped.
   - Storing `organization_id` directly on domain tables enables both FastAPI dependency filtering **and** PostgreSQL Row-Level Security (`SET LOCAL app.current_organization_id = ...`) as defense-in-depth.
2. **Unified Metadata & Migration Integrity**:
   - Single metadata entrypoint (`app/db/base.py` imported by `alembic/env.py`) tracking **100% of active ORM models**—no out-of-band `create_all` scripts.
   - Add a **baseline/reconciliation migration** (preserving existing 0001–`7d88ff16a2f5` history intact) or clean squash strategy with safe forward-only migrations to restore/reconcile dropped active tables (`report_executive_analyses`, `validation_versions`, `knowledge_documents`, `swot_*`, `positioning_*`, `ml_*`, canonical `architecture_*`/`planning_*`) without breaking existing environments.
   - `AuditLog.organization_id` uses `ON DELETE SET NULL` (not `CASCADE`) so compliance records survive tenant offboarding.

---

## 4. AI Orchestration & Background Execution

1. **Unified `LLMGateway`**:
   - Migrate off deprecated `google.generativeai` to `google-genai` / `langchain-google-genai` behind a single `LLMGateway` (`app/core/ai_gateway.py`).
   - Track model, prompt/completion tokens, latency, status, and `organization_id`/`project_id` on every call; deduct from the tenant's AI Credit Ledger; **never return silent hardcoded mocks in production** (explicitly surface `503 AI_PROVIDER_UNAVAILABLE` or test-mode-only deterministic fakes gated by `ENVIRONMENT == "test"`).
2. **Durable LangGraph Execution**:
   - Replace per-request `MemorySaver` with **`AsyncPostgresSaver`** (checkpointed in PostgreSQL) + a durable `workflow_runs` & `workflow_node_events` table.
   - Fix `ProjectState` contract so all nodes read/write canonical typed keys (`validation`, `competitors`, `personas`, `planning`, `roadmap`, `architecture`, `costs`, `ml`, `report`), fix `ml_node` `AsyncSessionLocal`, and persist each node's output into its canonical domain DB table upon completion.
3. **Worker Queue (`app/workers/`)**:
   - Introduce Redis-backed **ARQ** (async Python worker matching FastAPI/SQLAlchemy Async) for long-running LangGraph workflows, document/Qdrant ingestion, PDF exports, and ML training jobs—stream progress to the UI via SSE (`GET /workflows/runs/{run_id}/stream`) or polling.

---

## 5. Security Boundaries

- **AuthN**: Enforce `user.is_active == True and user.deleted_at is None` in `get_current_user`; enforce email verification (`expires_at = now + 24h`) + working `/verify-email`, `/refresh` (with rotation & revocation), `/logout`, `/forgot-password`, `/reset-password`.
- **AuthZ**: Replace broken `get_project_with_access` with `require_project_access(min_role="member")` that verifies `Membership(user_id, project.organization_id)` and `project.deleted_at is None`. Remove all references to nonexistent `current_user.organization_id`/`current_organization_id`.
- **Network & Input**: Enforce strict `CORS_ORIGINS` allowlist (never `["*"]` with `allow_credentials=True`); require non-default `SECRET_KEY`/`JWT_SECRET` when `ENVIRONMENT == "production"`; wire fixed Redis sliding-window `rate_limit_middleware` and `setup_exception_handlers(app)` in `main.py`; validate avatar MIME/size and store in object storage (S3/R2) or sanitized static mount; enforce `ReportShare.expires_at` in `public_router.py`.

---

## 6. Testing Strategy

1. **Database & Migration Gate**: CI runs `alembic upgrade head` against a real PostgreSQL 15 service container + schema-parity check (`alembic check` against unified `Base.metadata`).
2. **Security & Isolation Suite**: Automated tests verifying every endpoint rejects unauthenticated requests (`401`), cross-organization `project_id`/`resource_id` access (`403`), inactive/deleted users (`401`), expired share tokens (`404`/`410`), and insufficient RBAC roles (`403`).
3. **Domain & AI Contract Tests**: Deterministic mocked `LLMGateway` tests for schema parsing and DB persistence; zero tests asserting hardcoded auto-seeded fake data in production services.
4. **Frontend Quality Gate**: Enable `vitest` + `@testing-library/react` for component/hook tests, `tsc --noEmit`, `next lint`, and Playwright smoke E2E tests covering login -> org switch -> project lifecycle.
