# ProductForge AI — Master Repository Audit (Phase 0)

> **Phase 1 & Phase 2 Update**: Phase 1 (Security, Authentication & Database Stabilization) and Phase 2 (Canonical Frontend Architecture, Route Consolidation & Auth/Workspace Experience) have been implemented. See [SECURITY_MODEL.md](file:///d:/ProductForge%20AI/docs/rebuild/SECURITY_MODEL.md), [AUTHENTICATION_ARCHITECTURE.md](file:///d:/ProductForge%20AI/docs/rebuild/AUTHENTICATION_ARCHITECTURE.md), [TENANT_ISOLATION.md](file:///d:/ProductForge%20AI/docs/rebuild/TENANT_ISOLATION.md), [DATABASE_STABILIZATION.md](file:///d:/ProductForge%20AI/docs/rebuild/DATABASE_STABILIZATION.md), [FRONTEND_ARCHITECTURE.md](file:///d:/ProductForge%20AI/docs/rebuild/FRONTEND_ARCHITECTURE.md), and [CANONICAL_ROUTE_MAP.md](file:///d:/ProductForge%20AI/docs/rebuild/CANONICAL_ROUTE_MAP.md).

> **Scope & Policy (Phase 0 Baseline)**: Phase 0 was strictly a **read-only architectural audit**; Phase 1 applied backend security, auth, tenant-isolation, infrastructure-wiring, and database-stabilization fixes without starting frontend redesign.

---

## 1. Executive Summary

ProductForge AI has an ambitious, broad foundation spanning Next.js 14 (`apps/web`), FastAPI (`apps/api`), PostgreSQL/SQLAlchemy 2.0 Async, Alembic, Redis, Qdrant, LangGraph multi-agent orchestration, and a Scikit-Learn/XGBoost ML engine.

However, the repository exhibits **severe architectural fragmentation across iterative build phases** (Legacy Core/Phase 10, Standalone Domain Modules, `module5_*`, and `module6_*`), **critical multi-tenant security vulnerabilities**, **broken Alembic migration history**, and **widespread mock/auto-seeded data masquerading as live AI/workflow execution**.

### Phase 1 Remediations Completed
- **Centralized Tenant Authorization**: Added `require_project_access` (`apps/api/app/api/dependencies.py`) and applied it across all project-scoped APIs, `workflows.py`, ML routers, and `reports` (eliminating the `created_by` removed-member bypass and uniformizing cross-tenant denials to `404`).
- **Authentication Lifecycle**: Completed `/verify-email`, `/resend-verification`, `/refresh` (with rotation & reuse family revocation), `/logout`, `/forgot-password`, `/reset-password`, `/sessions`, active/deleted user rejection, `bcrypt` compatibility fix, and configurable `EmailService` (`console` outbox / `smtp`).
- **API & Infra Hardening**: Fixed wildcard CORS, added production secret/CORS validation on startup, wired `rate_limit_middleware` (Redis sliding window + in-memory fallback), `setup_exception_handlers`, `redis_manager` lifespan, `/static/avatars` mount, `AsyncSessionLocal` background safety in `knowledge_base`, `ReportShare.expires_at` enforcement, and `app/workers/queue.py` ARQ readiness.
- **Database & Alembic Stabilization**: Unified `app/db/base.py` (110 tables) into `alembic/env.py`, resolved clean-DB migration blockers (`0024`, `0030`, `e23fe707955d`, `alembic_version` column width), added non-destructive `0056_phase1_stabilization` reconciling all missing tables/columns and adding `organization_id` + consistency triggers, and verified on isolated PostgreSQL 16.14 (`productforge_phase1_test`).

### Remaining Non-Phase-1 Limitations
- Frontend redesign, route consolidation, and raw `fetch` migration (Phase 2).
- Consolidation of duplicate domain modules (`module5_*` vs legacy, `module6_architecture` vs `research_architect`), removal of mock auto-seeding in legacy services, and sync `Session` conversion inside pre-existing module bodies (Phase 3).
- Durable LangGraph `AsyncPostgresSaver` & ARQ worker process execution (Phase 4).
- Billing, Stripe, usage metering, AI credit accounting, tenant API keys, webhooks, and admin UI (Phase 5).
1. **What Actually Works**:
   - **Organization & Project Core CRUD**: `organizations`, `projects`, and `invitations` (invite/accept) enforce real PostgreSQL persistence and `Membership` RBAC (`apps/api/app/api/v1/organizations.py`, `projects.py`).
   - **Dashboard Aggregation**: `apps/api/app/api/v1/dashboard.py` & `DashboardService` execute real cross-table aggregations scoped by `get_membership(organization_id)`.
   - **Executive Reports Module**: `apps/api/app/modules/reports/` implements real DB CRUD, section aggregation, versioning (`ReportVersion`), sharing (`ReportShare`), and Markdown/JSON/PDF export, guarded by `verify_project_access`.
   - **ML Training & Prediction Pipeline (Engine)**: `apps/api/app/ml/` (`TrainingService`, `ModelTrainer`, `ModelLoader`, `Predictor`, `ShapEngine`, `RiskEngine`) performs real XGBoost/Scikit-Learn training, deterministic seed generation, inference, and SHAP explainability against saved `.pkl` bundles.
   - **Frontend Build & Type Safety**: `npx tsc --noEmit` passes with **0 errors**, and `npx next lint` passes with **0 errors (4 warnings)**.
   - **Backend Unit/Mock Test Suite**: `py -m pytest tests/ -q` passes **88/88 tests** on in-memory SQLite (though many tests explicitly assert mock/auto-seed behavior and skip Alembic/PostgreSQL).

2. **Critical Blockers Preventing Production SaaS Launch**:
   - **Cross-Tenant IDOR & Unauthenticated Endpoints**: `get_project_with_access` (`apps/api/app/api/dependencies.py:14-22`) never checks `organization_id` or `Membership`; ~20+ routers rely solely on `get_current_user` or broken `get_project_with_access`; `apps/api/app/api/v1/workflows.py` has **zero authentication**.
   - **Broken Auth Lifecycle**: Registration sets `is_verified=False` and `expires_at=now()`, login rejects unverified users, and `/verify-email`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password` routes do not exist in `apps/api/app/api/v1/auth.py` (nor in `apps/web`).
   - **Clean-DB Alembic Failure & Schema Drift**: `alembic upgrade head` fails from an empty DB due to duplicate `features` (`0012` vs `0024`), duplicate `module5_feature_priorities` (`0030` vs `0032`), and unguarded `drop_index` on non-migrated `dataset_uploads` (`e23fe707955d`). Later migrations (`e23fe707955d`, `f89ed28d15db`, `4dc9004bd5e7`) drop 64 tables that live routers still reference.
   - **Double-Prefix Routing Bug**: `apps/api/app/api/api_v1.py:74-83` mounts 7 Phase-10 routers under `/api/v1/...` inside `api_router` (already mounted at `/api/v1` in `main.py`), producing `/api/v1/api/v1/...` URLs. `ml/router.py` similarly double-mounts `/explanations/explanations/...`.
   - **Sync `Session` vs Async `AsyncSession` Crashes**: 15+ module routers (`jtbd`, `journey_mapping`, `research_intelligence`, `mvp`, `feature_extraction`, `prioritization`, `mvp_scope`, `release_planning`, `prd`, `module5_*`, `module6_architecture`) mix synchronous `Session` calls or un-awaited repository calls with async `get_db`.
   - **Fake / Hardcoded Core Capabilities**: `workflows` telemetry, `RoadmapService`, `ArchitectService`, `CostService` (except `calculate_costs`), `CompetitorResearchService`, `module5_visualization`, `module5_mvp`, and multiple frontend pages (`/workflows`, `/architecture`, `/costs`, `/roadmap`, `/dashboard/predictions`, `ReportAnalyticsDashboard`) auto-seed or return hardcoded mock data.
   - **SaaS Commercial Layer Absent**: Zero billing, Stripe, subscriptions, usage metering, AI credit accounting, tenant API keys, webhooks, or platform admin capabilities.

---

## 2. Repository Structure Overview

| Path | Purpose | Actual State |
|---|---|---|
| `apps/web/` | Next.js 14 App Router frontend (TypeScript, Tailwind CSS, Zustand, React Query, SWR) | 85 `page.tsx` routes; compiles (`tsc` 0 errors), but heavily duplicated routes, 6 broken sidebar links, mixed Axios vs unauthenticated `fetch('/api/v1/...')`. |
| `apps/api/` | FastAPI backend (Python 3.11, SQLAlchemy 2.0 Async, Alembic, LangGraph, XGBoost/SHAP) | 40+ mounted routers; mixed async/sync code, severe module duplication, broken tenant isolation, 55 Alembic migrations. |
| `packages/` | Intended monorepo shared packages (`eslint-config`, `shared`, `ui`) | **Empty directories (0 files)**; `apps/web/next.config.js` still lists `transpilePackages: ['ui']`. |
| `docker/` & `docker-compose.yml` | Local multi-container stack (`postgres:15`, `redis:7`, `qdrant/qdrant`, `api`, `web`) | Functional dev compose file; embeds default dev secrets and mounts `./apps/api:/app`. |
| `.github/workflows/` | CI pipelines (`backend-ci.yml`, `build.yml`, `frontend-ci.yml`, `test.yml`) | **Placeholder `echo` stubs only** (~170 bytes each). |
| `docs/` | Architecture, auth, coding standards, database docs | Partially outdated (describes single clean architecture and `/auth/refresh` / `/auth/logout` routes that are unimplemented). |
| `scripts/` & `apps/api/scripts/` | Automation & DB seeding | Root `scripts/` is empty; `apps/api/scripts/seed.py` fails against current `User` model (`username`/`full_name`/`hashed_password` removed). |
| `write_models.py` (root) | One-off codegen script at repo root | Dangerous leftover script that overwrites `apps/api/app/models/{user,refresh_token,...}.py` with older schema. |

---

## 3. Verification Checks Executed During Phase 0

| Check | Command | Outcome | Notes / Caveats |
|---|---|---|---|
| Frontend TypeScript | `cd apps/web && npx tsc --noEmit` | **Exit 0** (0 errors) | `tsconfig.json` excludes `tests/` (`SWOTGrid.test.tsx`, which lacks `vitest` dependency). |
| Frontend ESLint | `cd apps/web && npx next lint` | **Exit 0** (0 errors, 4 warnings) | Warnings: `react-hooks/exhaustive-deps` in 3 files, `@next/next/no-img-element` in `settings/profile/page.tsx`. |
| Alembic Heads | `cd apps/api && py -m alembic heads` | **Exit 0** -> `7d88ff16a2f5 (head)` | Single linear head; however, clean DB `upgrade head` would fail on duplicate table/index drops (verified by code inspection; **not** executed). |
| Backend Pytest | `cd apps/api && py -m pytest tests/ -q --tb=short` | **88 passed, 6 warnings** (68.20s) | Uses in-memory SQLite (`tests/conftest.py`), mocks LLMs/agents, and tests mock telemetry/roadmap/cost services. 6 root `apps/api/test_*.py` scripts are outside `testpaths = tests` and uncollected. |

---

## 4. Architecture & Subsystem Health Summary

| Subsystem | Rating | Summary |
|---|---|---|
| **Frontend Shell & Routing** | Fragile | Duplicate `<AppProviders>` and `#main-content` in `DashboardLayout`; missing `<Toaster />` (`sonner`); 6/9 `Sidebar` links 404; `/settings`, `/project/[id]`, `/architecture`, `/costs`, `/roadmap`, `/workflows`, `/organizations` lack `AuthGuard`. |
| **Authentication & RBAC** | Broken / Incomplete | `AuthService` email verification is `pass`; missing `/verify-email`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password` endpoints and UI pages; `get_current_user` ignores `is_active`/`deleted_at`; `get_project_with_access` ignores `organization_id`. |
| **Domain APIs & Modules** | Fragmented | 4 overlapping generations of modules (`v1/*`, `modules/mvp*`, `modules/module5_*`, `modules/module6_*`); multiple runtime `AttributeError`/`ImportError`/sync-`Session` bugs. |
| **LangGraph Orchestration** | Broken / Unwired | `MemorySaver` created per-request (no persistence across requests); `state.validation_data`/`competitor_data`/`persona_data` mismatch `state.validation`/`competitors`/`personas`; `ml_node.py` `ImportError` (`async_session`); not wired to `api/v1/workflows.py`; `app/workers/` empty. |
| **Database & Migrations** | Critical Risk | 55 migrations contain 3 fatal clean-DB errors and 64 destructive `DROP TABLE`s in revisions 52–54 that conflict with live ORM models and routers; `alembic/env.py` misses `app/db/base.py`. |
| **ML Pipeline** | Partially Functional | Real XGBoost/RandomForest/SHAP inference & training work with `.pkl` artifacts, but models are global (no tenant isolation), `dataset_router`/`integration_router` crash on `current_user.current_organization_id`, and `predictions.py` has double `/api/v1/api/v1` prefix. |
| **Vector & Cache Infra** | Underutilized / Broken | `redis_manager.connect()` never called at startup (`rate_limit_middleware` unused); Qdrant used only in `knowledge_base` (which crashes on `current_user.current_organization_id` and leaks `AsyncSession` into `BackgroundTasks`). |
| **SaaS Commercial Readiness** | Not Ready | No billing, subscriptions, usage metering, AI credits, API keys, webhooks, real email delivery, platform admin, or backups. |

---

## 5. Audit Deliverable Index

1. [REPOSITORY_AUDIT.md](file:///d:/ProductForge%20AI/docs/rebuild/REPOSITORY_AUDIT.md) — Executive repository & verification summary (this document).
2. [FRONTEND_ROUTE_INVENTORY.md](file:///d:/ProductForge%20AI/docs/rebuild/FRONTEND_ROUTE_INVENTORY.md) — Complete Next.js App Router, component, state, API client, and UX/a11y audit.
3. [BACKEND_API_INVENTORY.md](file:///d:/ProductForge%20AI/docs/rebuild/BACKEND_API_INVENTORY.md) — Complete FastAPI router, service, repository, ML, and LangGraph audit.
4. [FEATURE_IMPLEMENTATION_MATRIX.md](file:///d:/ProductForge%20AI/docs/rebuild/FEATURE_IMPLEMENTATION_MATRIX.md) — 24-capability end-to-end matrix mapping UI -> API -> Services/Agents -> DB -> Tests -> Status/Gaps/Duplicates.
5. [DATABASE_MIGRATION_AUDIT.md](file:///d:/ProductForge%20AI/docs/rebuild/DATABASE_MIGRATION_AUDIT.md) — Full 55-migration trace, ORM drift, multi-tenancy ownership, FK/index, versioning, and audit log findings.
6. [SAAS_READINESS_AUDIT.md](file:///d:/ProductForge%20AI/docs/rebuild/SAAS_READINESS_AUDIT.md) — Production SaaS capability assessment across 15 operational and commercial areas.
7. [DUPLICATION_AND_TECHNICAL_DEBT.md](file:///d:/ProductForge%20AI/docs/rebuild/DUPLICATION_AND_TECHNICAL_DEBT.md) — Canonical vs legacy/duplicate mapping, broken code, and security/reliability debt register.
8. [TARGET_ARCHITECTURE.md](file:///d:/ProductForge%20AI/docs/rebuild/TARGET_ARCHITECTURE.md) — Canonical target SaaS architecture (navigation, domain boundaries, data ownership, AI orchestration, security, testing).
9. [REBUILD_PHASE_PLAN.md](file:///d:/ProductForge%20AI/docs/rebuild/REBUILD_PHASE_PLAN.md) — Safe, incremental rebuild roadmap preserving existing functionality while remediating blockers and building SaaS foundations.
