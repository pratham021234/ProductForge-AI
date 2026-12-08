# Backend API, Services, Agents & ML Inventory (`apps/api`)

## 1. FastAPI Application & Cross-Cutting Infrastructure

- **Entrypoint**: `apps/api/app/main.py` mounts `app.api.api_v1.app` at `settings.API_V1_STR` (`/api/v1`).
- **CORS Vulnerability**: `main.py:16-22` sets `allow_origins=["*"]` with `allow_credentials=True`, ignoring `settings.CORS_ORIGINS`.
- **Unwired Core Middleware & Services**:
  - `setup_exception_handlers(app)` (`app/core/exceptions.py`) is never called in `main.py`.
  - `rate_limit_middleware` (`app/core/rate_limit.py`) is never registered (and has a `request.client.host` NoneType risk + 1-second timestamp member collision in Redis `ZADD`).
  - `redis_manager.connect()` / `close()` (`app/core/redis.py`) are never attached to FastAPI lifespan -> `redis_manager.client` is always `None`.
  - `apps/api/app/middleware/` and `apps/api/app/workers/` are **completely empty directories**.
  - `UserSettingsService.upload_avatar` writes to `public/avatars/` and returns `/static/avatars/...`, but `main.py` mounts no `/static` route.
- **Broken Auth & Access Dependencies**:
  - `get_current_user` (`app/dependencies/auth.py:12-37`) does **not** verify `user.is_active` or `user.deleted_at is None`.
  - `get_current_active_user` (`app/api/dependencies.py:11-12`) returns `current_user` without checking `is_active`.
  - `get_project_with_access` (`app/api/dependencies.py:14-22`) fetches `project_repo.get(db, id=project_id)` without checking `deleted_at` or `Membership` in `project.organization_id` (**critical cross-tenant IDOR**).
  - `User` (`app/models/user.py`) has no `organization_id` or `current_organization_id`, causing `AttributeError` in `knowledge_base/router.py`, `mvp/router.py`, `ml/routers/dataset_router.py`, and `ml/routers/integration_router.py`.

---

## 2. Double-Prefix Mounting Bugs in `api_v1.py` & `ml/router.py`

1. **`app/api/api_v1.py:74-83`** includes 7 routers with `prefix="/api/v1/..."` inside `api_router` (mounted at `/api/v1` in `main.py:24`):
   - `/api/v1/api/v1/research/competitor` (`research_competitor.router`)
   - `/api/v1/api/v1/research/persona` (`research_persona.router`)
   - `/api/v1/api/v1/research/pm` (`research_pm.router`)
   - `/api/v1/api/v1/research/roadmap` and `/api/v1/api/v1/roadmaps` (`research_roadmap.router`)
   - `/api/v1/api/v1/research/architect` and `/api/v1/api/v1/architectures` (`research_architect.router`)
   - `/api/v1/api/v1/costs` and `/api/v1/api/v1/cost-estimates` (`costs.router`)
   - `/api/v1/api/v1/predictions` (`predictions.router`)
2. **`app/ml/router.py`** mounts `explainability_router` (which already declares `prefix="/explanations"`) at `prefix="/explanations"`, yielding `/api/v1/ml/explanations/explanations/*`.

---

## 3. Complete `app/api/v1/*` Router Inventory

| Router | Mounted Path(s) & Key Endpoints | Auth / Tenant Guard | Implementation & Issues |
|---|---|---|---|
| `health.py` | `GET /api/v1/health`, `/`, `/liveness`, `/readiness` | Public | Real DB `SELECT 1`; Redis always `"disconnected"`. |
| `auth.py` | `POST /api/v1/auth/register`, `POST /login`, `GET /me` | `/me`: `get_current_user` | `verify_email` is `pass`; no `/verify-email`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`; `expires_at=now()` bug on verification & refresh tokens; `EmailVerificationService` only logs mocks. |
| `users.py` | `GET|PUT /api/v1/users/me`, `POST /avatar`, `PUT /change-password`, `PUT /notifications`, `GET /export`, `DELETE /account` | `get_current_user` | Real DB (`user_settings_service`); unsafe avatar extension handling + unmounted `/static` URL. |
| `organizations.py` | `POST|GET /api/v1/organizations`, `GET|PATCH|DELETE /{organization_id}` | `get_current_user` + `require_{member,admin,owner}` | **Working** real DB + RBAC. |
| `memberships.py` | `GET|DELETE /api/v1/organizations/{organization_id}/members`, `POST /leave` | `require_member` / `require_admin` | **`GET` (`list_members`) body is `pass`** -> returns `None`, failing schema validation. |
| `invitations.py` | `POST /api/v1/organizations/{organization_id}/invite`, `POST /invitations/{token}/{accept,reject}` | `require_admin` (invite), `get_current_user` (accept/reject) | `POST /reject` body is `pass` (no-op); invite/accept work in DB (no real email sent). |
| `projects.py` | `POST|GET /api/v1/projects`, `GET|PUT|DELETE /{project_id}`, `POST /{project_id}/{duplicate,archive,restore}` | `get_membership` + `verify_project_access` | **Working** real DB + proper org & role checks. |
| `dashboard.py` | `GET /api/v1/dashboard/{overview,health-score,modules-progress,workflow,activities,insights}`, `POST /insights/dismiss`, `POST /quick-action` | `get_membership(organization_id)` | Real DB aggregations; `/insights/dismiss` is a no-op; `executive_metrics` deltas are static strings; `quick-action` returns static URLs. |
| `idea_validation.py` | `GET /api/v1/projects/{project_id}/validation`, `POST /analyze`, `GET|POST /versions*`, `GET /compare`, `GET /trends` | `get_current_user` (**NO org/project check**) | Auto-seeds hardcoded scores on `GET`; `ValidationAgent` falls back to static `ValidationResult`; `validation_versions` table does not exist in Alembic! |
| `competitors.py` | `GET /api/v1/projects/{project_id}/{competitor-analysis,competitors,compare}`, `POST /generate`, `/regenerate` | `get_current_user` (**NO org/project check**) | Auto-seeds HubSpot/Zoho/Pipedrive mocks; `POST /generate` never calls AI; `compare` fabricates prices/SWOT. |
| `competitor_research.py` | `POST /api/v1/projects/{project_id}/competitors/research`, `GET /competitors`, `GET|POST /api/v1/competitors/{competitor_id}*` | `get_current_user` (**NO org/project check**) | **Broken at runtime**: calls missing `.industry`, `.get()`, `.store_research()`, `.get_with_research()`. |
| `feature_matrix.py` | `POST|GET /api/v1/projects/{project_id}/feature-matrix*` | `get_current_user` (**NO org/project check**) | **Broken at runtime**: calls missing `competitor_repo.get_with_research`; hardcodes `"Core Features"`. |
| `market_gaps.py` | `POST|GET /api/v1/projects/{project_id}/market-gaps*` | `get_current_user` (**NO org/project check**) | **Broken at runtime**: accesses dropped/missing `analysis.market_gaps`, `comp.target_market`, `MarketGap.analysis_id`. |
| `research_competitor.py` | `GET /api/v1/api/v1/research/competitor/{project_id}` | `get_current_user` (**NO org/project check**) | Double prefix + auto-seeds mock data. |
| `research_persona.py` | `GET /api/v1/api/v1/research/persona/{project_id}` | `get_current_user` (**NO org/project check**) | Double prefix; reads `app/models/persona.py` (404 if empty). |
| `research_pm.py` | `GET /api/v1/api/v1/research/pm/{project_id}` | `get_current_user` (**NO org/project check**) | Double prefix; reads `app/models/pm.py` (404 if empty). |
| `research_roadmap.py` | `GET|PUT|DELETE / POST /{generate,regenerate,restore,clone} / GET /{versions,sprints,milestones,dependencies,releases,export}` at `/api/v1/api/v1/{research/roadmap,roadmaps}` | `get_current_user` (**NO org/project check**) | Double prefix + **100% hardcoded mock** (`DEFAULT_ROADMAP_CONTENT`, fake 3 versions, `restore` resets to default). |
| `research_architect.py` | `GET|PUT|DELETE / POST /{generate,regenerate,restore,clone,compare} / GET /{versions,artifacts,openapi,sql,diagrams,export}` at `/api/v1/api/v1/{research/architect,architectures}` | `get_current_user` (**NO org/project check**) | Double prefix + **100% hardcoded mock** (`DEFAULT_ARCHITECTURE_CONTENT`, `restore` ignores `version_id`). |
| `costs.py` | `GET|PUT|DELETE / POST /{generate,calculate,scenarios/compare,restore,clone} / GET /{scenarios,versions,export}` at `/api/v1/api/v1/{costs,cost-estimates}` | `get_current_user` (**NO org/project check**) | Double prefix + mostly hardcoded mock (`DEFAULT_COST_REPORT`, static scenario deltas); only `calculate_costs` runs real math. |
| `predictions.py` | `POST /generate`, `GET /{project_id}`, `POST /train` at `/api/v1/api/v1/predictions` | `get_current_user` (**NO org/project check**; any user can train!) | Double prefix; runs real `Predictor` + `MLAgent` + `TrainingService`, persisted to `startup_predictions`. |
| `workflows.py` | `GET /api/v1/workflows/projects/{project_id}`, `POST /run`, `POST /resume`, `GET /logs`, `GET /history` | **UNAUTHENTICATED** (zero auth!) | **100% fake/mock** (`WorkflowTelemetryService`); never invokes `WorkflowOrchestratorService`. |

---

## 4. Domain Modules (`apps/api/app/modules/*`) & `pm_agent` Router

| Module / Router | Mounted Prefix | Auth / Tenant Guard | DB Session / Bugs / Real vs Mock |
|---|---|---|---|
| `pricing` | `/api/v1/projects/{project_id}/pricing` | `get_current_user` (**NO org check**) | Async OK; mock fallback if no Gemini key; float->`String(100)` bug; tables dropped in `e23fe707955d`. |
| `swot` | `/api/v1/projects/{project_id}` | `get_current_user` (**NO org check**) | Async OK; mock fallback if no Gemini key; tables dropped in `e23fe707955d`. |
| `positioning` | `/api/v1/projects/{project_id}` | `get_current_user` (**NO org check**) | Async OK; mock fallback + hardcoded `market_gaps`; tables dropped in `e23fe707955d`. |
| `modules/dashboard` | `/api/v1/dashboard` | `get_current_user` (**NO org check**) | **Broken**: queries nonexistent `CompetitorPricing.average_price` & `pricing_analysis_id`. |
| `knowledge_base` | `/api/v1/knowledge` | `get_current_user` + broken `current_organization_id` | **Broken**: `AttributeError` on `current_user.current_organization_id`; passes request `AsyncSession` to `BackgroundTasks`; tables dropped in `e23fe707955d`. Uses Qdrant (`competitor_research`, `market_research`). |
| `customer_research` | `/api/v1/projects/{project_id}/customer-research` | `get_current_user` (**NO org check**) | Auto-seeds 3 mock personas; `compare` returns hardcoded radar/insights; `icp_agent.generate_icp` `TypeError`; tables dropped in `e23fe707955d`. |
| `jtbd` | `/api/v1/projects/{project_id}/jtbd` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`, un-awaited repo calls; `jtbd_reports` dropped in `e23fe707955d`. |
| `journey_mapping` | `/api/v1/journey` | `get_project_with_access` (GET/regen) / none (`POST /generate`) | **Broken**: sync `Session` vs async `get_db`, un-awaited repo calls; tables dropped in `e23fe707955d`. |
| `research_intelligence` | `/api/v1/research` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`, un-awaited repo calls. |
| `mvp` | `/api/v1` (`/mvp*`, `/groups*`, `/features*`) | `get_current_active_user` + broken `current_user.organization_id` | **Broken**: `AttributeError` on `organization_id`; sync `Session` vs async `get_db`; `feature_groups`/`features` dropped in `f89ed28d15db`. |
| `feature_extraction` | `/api/v1/projects/{project_id}/features` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` + undefined `validation_report_repository`; tables dropped in `f89ed28d15db`. |
| `prioritization` | `/api/v1/prioritization` | `get_project_with_access` (except `PATCH /{feature_id}`) | **Broken**: sync `Session` vs async `get_db`; `feature_prioritizations` dropped in `f89ed28d15db`. |
| `mvp_scope` | `/api/v1/projects/{project_id}/mvp-scope` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`; tables dropped in `f89ed28d15db`. |
| `release_planning` | `/api/v1/projects/{project_id}/release-plans` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`; tables dropped in `f89ed28d15db`. |
| `prd` | `/api/v1` (`/projects/{id}/prd*`, `/prd/{id}*`) | `get_project_with_access` / `get_current_active_user` | **Broken**: sync `Session` vs async `get_db`; tables dropped in `f89ed28d15db`. |
| `module5_mvp` | `/api/v1/projects/{project_id}/module5-mvp` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`; seeds hardcoded dummy features. |
| `module5_feature_extraction` | `/api/v1/projects/{project_id}/module5-features` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`; passes hardcoded mock context to agent. |
| `module5_prioritization` | `/api/v1/projects/{project_id}/module5-prioritization` | `get_current_user` (**NO org/project check**) | Async OK; catches errors and returns `completed_fallback`. |
| `module5_mvp_scope` | `/api/v1/projects/{project_id}/module5-mvp-scope` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` vs async `get_db`; mocks target market & constraint. |
| `module5_prd` | `/api/v1` (`/projects/{id}/module5-prds*`, `/module5-prds/{id}*`) | `get_project_with_access` / `get_current_active_user` | **Broken**: sync `Session` vs async `get_db`; `/module5-prds/{prd_id}` explicitly skips project check (`# Skipping for brevity`). |
| `module5_visualization` | `/api/v1/projects/{project_id}/module5-visualization` | `get_current_user` (**NO org/project check**) | Async OK; auto-seeds 10 hardcoded ProductForge platform features on `GET`. |
| `module5_reporting` | `/api/v1/projects/{project_id}/module5-reports*` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session` + nonexistent repo imports & attributes (`item.feature_id`, `v.problem_statement`). |
| `module6_architecture` | `/api/v1/projects/{project_id}/module6-architectures*` | `get_project_with_access` (**NO org check**) | **Broken**: `ImportError` (`app.modules.mvp_generator.repository` does not exist), sync `Session`, wrong `get_project` args, all 11 tables dropped in `4dc9004bd5e7`. |
| `reports` | `/api/v1/projects/{project_id}/reports*`, `/api/v1/share/{token}` | **Working `verify_project_access`** (except intentional public `/share/{token}`) | Real CRUD, aggregation, export, versions, shares. Bugs: `report_executive_analyses` dropped in `e23fe707955d`; `CostNormalizer` hardcoded unavailable; `PredictionNormalizer` reads nonexistent `success_probability`; `public_router` ignores `expires_at`. |
| `agents/pm_agent` | `/api/v1/projects/{project_id}/pm-agent/generate` | `get_project_with_access` (**NO org check**) | **Broken**: sync `Session`, missing `await project_service.get_project(...)`. |

---

## 5. ML Engine Router Inventory (`apps/api/app/ml/`)

- **`/api/v1/ml/datasets/*`** (`dataset_router.py`): `POST /upload`, `GET /`, `POST /{upload_id}/process`, `GET /{upload_id}`, `GET /{upload_id}/report`, `DELETE /{upload_id}` — broken `current_user.current_organization_id` (`AttributeError`), random UUID fallback, zero org check on ID routes, tables dropped in `e23fe707955d`.
- **`/api/v1/ml/predict/*`** (`prediction_router.py`): `POST /`, `GET /history`, `GET /{prediction_id}` — lazy-loaded `current_user.memberships[0]` (`MissingGreenlet` risk) + random UUID fallback; tables dropped in `e23fe707955d`.
- **`/api/v1/ml/explanations/explanations/*`** (`explainability_router.py`): double prefix; zero org/project check.
- **`/api/v1/ml/integrate/{project_id}`** (`integration_router.py`): `AttributeError` on `current_user.organization_id`.
- **`/api/v1/ml/{health,train,models*}`** (`ml_router.py` + `ml/router.py`): global model registry (no tenant isolation; any authenticated user can train/activate/deactivate singleton `ModelLoader`); `ml_models` table dropped in `e23fe707955d`.

---

## 6. LangGraph Multi-Agent Orchestration (`apps/api/app/agents/`)

- **Graph (`app/agents/graph.py` & `graph_builder.py`)**:
  - Nodes: `input -> validation -> validation_approval -> competitor -> persona -> pm -> mvp_approval -> roadmap -> architect -> architecture_approval -> cost -> ml -> report -> END`.
  - Interrupt gates (`interrupt_before`): `validation_approval`, `mvp_approval`, `architecture_approval`.
- **Critical Execution Bugs**:
  1. **Broken Data Hand-off**: `validation_node`, `competitor_node`, and `persona_node` write `state.validation`, `state.competitors`, `state.personas`, while `pm_node`, `cost_node`, `ml_node`, and `report_node` read `state.validation_data`, `state.competitor_data`, `state.persona_data` (always empty).
  2. **`ml_node.py` Crash**: Imports `from app.db.session import async_session` (`ImportError`; only `AsyncSessionLocal` exists).
  3. **Ephemeral `MemorySaver`**: `GraphBuilder.__init__` creates a new `MemorySaver()` per `WorkflowOrchestratorService` / `GraphService` instantiation — state is lost across HTTP requests.
  4. **No Domain Persistence or Background Workers**: Only `ml_node` attempts DB persistence; `app/workers/` is empty; `WorkflowOrchestratorService` is never called by `api/v1/workflows.py`.
  5. **AI Provider Fragmentation**: `AIProvider` (`langchain_google_genai` `gemini-1.5-pro`), `ValidationLLMService` (`gemini-2.5-pro` via `os.environ` with static fallback), `GeminiValidationProvider` (`google.generativeai` deprecated SDK with mock fallback), plus per-agent raw `google.generativeai` calls (`competitor_research_agent.py`, `feature_matrix_agent.py`, `market_gap_agent.py`).
