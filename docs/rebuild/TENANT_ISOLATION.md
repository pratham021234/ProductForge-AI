# ProductForge AI — Tenant Isolation Architecture (Phase 1)

## 1. Tenant Hierarchy & Ownership Rules

- **Root Tenant**: `organizations` (`id`, `owner_id -> users.id ON DELETE RESTRICT`).
- **Membership Boundary**: `memberships` (`user_id`, `organization_id`, `role in ('owner', 'admin', 'member')`, indexed on both `user_id` and `organization_id`).
- **Workspace Container**: `projects` (`organization_id -> organizations.id ON DELETE CASCADE`, `created_by`, `updated_by`, `deleted_at`).
- **Domain Entities**: All 16 primary project-scoped domain tables (`idea_validations`, `validation_versions`, `reports`, `competitors`, `market_gaps`, `feature_matrices`, `personas`, `icps`, `jtbds`, `user_journeys`, `research_insights`, `roadmap_results`, `architecture_results`, `cost_estimations`, `startup_predictions`, `pricing_analysis`) now carry `organization_id` (`FK -> organizations.id ON DELETE CASCADE`, indexed) in addition to `project_id`.

## 2. Application-Layer Enforcement (`require_project_access`)

Every project-scoped API route must depend on `require_project_access(...)` (`require_project_read`, `require_project_write`, `require_project_admin`, `require_project_owner`) or an equivalent resource-to-project-to-membership resolver (`_authorize_*`):
1. Validates active, non-deleted user (`get_current_active_user`).
2. Verifies project exists and `deleted_at IS NULL`.
3. Verifies active `Membership(user_id, project.organization_id)`.
4. Returns `404` when project is missing OR user is not an active organization member (preventing IDOR and project existence leaks).
5. Returns `403` when an organization member lacks the required role.

### Secured Route Groups (Phase 1)
- `projects`, `dashboard`, `idea_validation`, `competitors`, `competitor_research` (incl. `/competitors/{id}`), `feature_matrix`, `market_gaps`
- `research_competitor`, `research_persona`, `research_pm`, `research_roadmap`, `research_architect`, `costs`, `predictions`
- `workflows` (`/workflows/projects/{id}*` + audit logging)
- `pricing`, `swot`, `positioning`, `modules/dashboard`, `knowledge_base`, `customer_research`, `jtbd`, `journey_mapping`, `research_intelligence`
- `mvp`, `feature_extraction`, `prioritization`, `mvp_scope`, `release_planning`, `prd`, `module5_*`, `module6_architecture`, `pm_agent`
- `reports` & `reports/versions` (removed-creator bypass fixed)
- `ml/datasets`, `ml/predict`, `ml/explanations`, `ml/integrate`, `ml/models` (training/activation restricted to `require_admin`)

## 3. Database-Layer Consistency Trigger

Migration `0056_phase1_stabilization` backfills `organization_id` from `projects.organization_id` and installs a PostgreSQL `BEFORE INSERT OR UPDATE` trigger (`sync_project_organization_id()`) on all 16 tenant tables:
- Auto-populates `NEW.organization_id` from `projects.organization_id` when omitted by legacy code.
- Raises a PostgreSQL exception if `NEW.organization_id <> projects.organization_id`, preventing cross-tenant foreign-key spoofing at the database layer.

## 4. PostgreSQL Row-Level Security (RLS) Evaluation

- **Readiness**: Adding `organization_id` directly to tenant tables satisfies the prerequisite for single-table RLS policies (`USING (organization_id = current_setting('app.current_organization_id', true)::uuid)`).
- **Why Deferred Beyond Phase 1**: Enabling `FORCE ROW LEVEL SECURITY` safely with SQLAlchemy async connection pooling requires:
  1. Per-request transaction-scoped `SET LOCAL app.current_organization_id` middleware/dependency **after** org resolution (including multi-org endpoints like `GET /organizations`, `POST /invitations/*/accept`, and public `/share/{token}` bypass roles).
  2. Separate non-bypass/admin database roles for migrations, background workers, and `auth` pre-tenant flows.
  3. Dedicated PgBouncer/AsyncPG pool reset verification so pooled connections never leak `app.current_*` GUCs across requests.
- **Recommendation**: Enable RLS in Phase 3/4 after worker queues and request-scoped tenant context middleware are standardized.
