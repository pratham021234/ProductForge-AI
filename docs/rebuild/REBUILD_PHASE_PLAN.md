# Rebuild Phase Plan (`ProductForge AI`)

This plan sequences the transformation from the current audited codebase to a production-ready, multi-tenant SaaS platform **without deleting working code prematurely or breaking existing database history**.

---

## Phase 1: Security, Auth & Migration Stabilization (Completed)
**Goal**: Eliminate critical security vulnerabilities, auth dead-ends, and DB/runtime crashes while keeping existing working features intact.

1. **Auth & Security Hardening**:
   - Fix `get_current_user` / `get_current_active_user` to enforce `is_active` and `deleted_at is None`.
   - Fix `get_project_with_access` (`app/api/dependencies.py`) to verify `Membership(user_id, project.organization_id)` and `project.deleted_at is None`.
   - Add `get_current_user` + `require_project_access` to **all** unprotected routers (starting with `workflows.py`, `idea_validation.py`, `competitors.py`, `costs.py`, `predictions.py`, `module5_*`, `module6_*`, `ml/*`).
   - Complete `AuthService` & `api/v1/auth.py`: fix `expires_at` on `VerificationToken`/`RefreshToken`, implement `/verify-email`, `/refresh` (token rotation), `/logout`, `/forgot-password`, `/reset-password`, and wire real email provider (SMTP/Resend with console fallback in dev only).
   - Fix `memberships.py` `list_members` (`pass` -> real query) and `invitations.py` `reject`.
   - Fix `main.py`: enforce `settings.CORS_ORIGINS`, attach `redis_manager` lifespan, register `setup_exception_handlers(app)`, fix & register `rate_limit_middleware`, enforce `ReportShare.expires_at`.
2. **Routing & Runtime Crash Fixes**:
   - Remove duplicate `/api/v1` prefix from `api_v1.py:74-83` and duplicate `/explanations` prefix from `ml/router.py` (optionally keep temporary redirect/alias during transition).
   - Fix `User.current_organization_id` / `organization_id` `AttributeError`s in `knowledge_base`, `mvp`, `dataset_router`, `integration_router` to resolve organization via `X-Organization-ID` + `Membership`.
   - Convert sync `Session` / un-awaited calls to `AsyncSession` across `jtbd`, `journey_mapping`, `research_intelligence`, `mvp*`, `prd`, `module5_*`, `module6_architecture`, `pm_agent`.
3. **Alembic & Metadata Unification (Non-Destructive)**:
   - Unify `app/db/base.py` and `app/models/__init__.py` so `alembic/env.py` tracks all active models; archive `write_models.py` and `create_*_tables.py`.
   - Preserve existing `0001`–`7d88ff16a2f5` history; add a **non-destructive reconciliation migration** restoring/reconciling dropped active tables (`report_executive_analyses`, `validation_versions`, `knowledge_documents`, `swot_*`, `positioning_*`, `ml_*`, etc.) and missing ORM columns. (Fix clean-DB migration bootstrap via documented baseline or guarded DDL only if approved for fresh environments).

**Exit Criteria**: Zero unauthenticated/cross-tenant IDOR endpoints; full auth lifecycle works end-to-end; `alembic check` passes against Postgres 15.

---

## Phase 2: Frontend Consolidation & Shell Integrity (Completed)
**Goal**: Establish one coherent, secure, responsive Next.js shell with zero broken links or unauthenticated API calls.

1. **Shell & Provider Cleanup**:
   - Remove nested `<AppProviders>` and duplicate `#main-content` from `dashboard/layout.tsx`.
   - Mount `<Toaster />` (`sonner`) once in `AppProviders`.
   - Wrap `/settings/*` and `/organizations/*` in `AuthGuard` + unified shell; fix `SettingsLayout` dark mode and mobile nav; fix `/settings/account` redirect (`/auth/login`).
   - Add `/auth/register`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password`, `/invitations/[token]`, and Header **Logout** menu.
2. **Navigation & Workspace Integrity**:
   - Fix the 6 dead links in `Sidebar.tsx`, `MobileNavSheet.tsx`, and `CommandMenu.tsx` to point to real workspace/project-scoped routes.
   - Auto-select initial `activeWorkspaceId` on login in `WorkspaceSwitcher`; inject `X-Organization-ID` header in `src/lib/api.ts`; fix `/dashboard/competitors` `projects.items.map` crash and `QuickActionsPanel` routes.
3. **Transport & State Standardization**:
   - Replace all raw `fetch('/api/v1/...')` and hardcoded `localhost:8000` calls with `src/lib/api.ts` (including `ReportHeader`, `ShareDialog`, `share/[token]`, `predictions`, `module5-*`, `jtbd`, `journey`).
   - Redirect duplicate `/architecture/*`, `/costs/*`, `/roadmap/*`, `/workflows`, `/project/[id]/*` routes to canonical `/dashboard/projects/[id]/*`.
   - Consolidate `src/store/` into `src/stores/` and migrate `swr` hooks to `@tanstack/react-query`.

**Exit Criteria**: Zero 404 navigation links, zero unauthenticated `fetch` calls, all auth flows & workspace switching verified in browser.

---

## Phase 3: Domain Consolidation & Elimination of Hardcoded Mocks
**Goal**: Replace fake auto-seeded services with real AI-backed, DB-persisted canonical modules.

1. **Unified `LLMGateway`**: Consolidate `AIProvider`, `ValidationLLMService`, and `GeminiProvider` onto `google-genai` / `langchain-google-genai` with structured outputs, retries, and explicit error handling (remove silent production mock fallbacks).
2. **Consolidate Discovery & Research**:
   - Unify `competitors`, `competitor_research`, `feature_matrix`, `market_gaps`, `pricing`, `swot`, `positioning` into the canonical `discovery` domain; remove HubSpot/Zoho/Pipedrive auto-seeding.
   - Unify `customer_research`, `persona`, `jtbd`, `journey_mapping`, `research_intelligence` onto one canonical schema (fix `ICPAgent.generate_icp` signature); remove auto-seeded personas.
   - Fix `idea_validation` to remove fake score auto-seeding and persist `ValidationVersion`.
3. **Consolidate Planning (`module5_*` + `prd` + `release_planning`)**:
   - Establish one canonical `planning` pipeline (Feature Extraction -> RICE/ICE/MoSCoW Prioritization -> MVP Scope -> Whole-Product & Feature PRDs -> Release/Sprint Plans); fix `module5_reporting` or retire into `modules/reports`.
4. **Consolidate Architecture, Roadmap & Costs**:
   - Merge `research_architect` into canonical `module6_architecture` + `ArchitectAgent` (fixing `mvp_generator` dependency).
   - Wire `RoadmapAgent` into `RoadmapService` with real DB versioning (eliminating `DEFAULT_ROADMAP_CONTENT` & fake 3-version list).
   - Wire `CostAgent` into `CostService` + fix `CostNormalizer` in `reports` (eliminating `DEFAULT_COST_REPORT` & mock `/costs/cloud` UI).
5. **Tenant-Scope ML & Fix Reports**:
   - Scope `MLPrediction`, `DatasetUpload`, `MLExplanation`, and `IntegrationService` by `organization_id`; fix `PredictionNormalizer.prediction_score`; wire real report analytics/timeline queries.

**Exit Criteria**: Every product module executes real DB + real AI/ML logic with zero hardcoded auto-seeding.

---

## Phase 4: Durable LangGraph Orchestration & Background Workers
**Goal**: Turn the multi-agent pipeline into a real, resumable, observable asynchronous engine.

1. **Worker Infrastructure (`app/workers/`)**: Add Redis-backed ARQ worker service in `docker-compose.yml` for LangGraph runs, knowledge base ingestion (fixing request-scoped `AsyncSession` leak), PDF exports, and ML training.
2. **LangGraph Repair & Persistence**:
   - Fix `ProjectState` key alignment (`validation`, `competitors`, `personas`, etc.) across all nodes and fix `ml_node` `AsyncSessionLocal` import.
   - Replace ephemeral `MemorySaver` with `AsyncPostgresSaver` + durable `workflow_runs` / `workflow_node_events` tables.
   - Persist every node's artifacts directly to canonical domain tables and expose SSE/polling endpoints on `api/v1/workflows.py` (authenticated & tenant-scoped).

**Exit Criteria**: Full Idea-to-Launch workflow runs asynchronously, survives API restarts, pauses/resumes at approval gates, and populates all project modules.

---

## Phase 5: SaaS Commercial Layer, Observability & Production Ops
**Goal**: Enable commercial multi-tenant SaaS operations.

1. **Subscriptions, Usage & AI Credits**:
   - Implement `plans`, `subscriptions`, `usage_records`, and `ai_credit_ledger` tables + Stripe Checkout/Portal/Webhook integration (`stripe-python`).
   - Enforce plan limits (projects, seats, storage, monthly AI credits) via FastAPI dependencies and display live usage in `/organizations/[orgId]/settings/billing`.
2. **Enterprise SaaS Capabilities**:
   - Tenant-scoped API keys (hashed, prefixed, scoped) and outbound webhooks (signed HMAC with retries).
   - Platform Admin console (`/admin`) for tenant/usage/model governance.
   - Real notification pipeline (email + in-app notifications table respecting `User.preferences`).
3. **Observability, CI/CD & Backups**:
   - Replace `.github/workflows/*.yml` placeholders with real CI (Postgres 15 + Redis + Alembic check + Pytest + Vitest + `tsc` + `next build`).
   - Add Prometheus/OpenTelemetry instrumentation, Sentry error tracking, automated `pg_dump` + Qdrant backup scripts, and production Kubernetes/Compose deployment configs.

**Exit Criteria**: Production SaaS checklist verified against live Postgres/Redis/Qdrant, Stripe test mode, and full E2E CI pipeline.
