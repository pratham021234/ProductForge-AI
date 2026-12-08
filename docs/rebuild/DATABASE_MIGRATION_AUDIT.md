# Database & Alembic Migration Audit (`apps/api`)

> **Phase 1 Update**: Clean-database Alembic migration blockers, metadata registration split, and dropped active tables/columns have been resolved non-destructively via `0056_phase1_stabilization` and verified on isolated PostgreSQL 16.14 (`productforge_phase1_test`). See [DATABASE_STABILIZATION.md](file:///d:/ProductForge%20AI/docs/rebuild/DATABASE_STABILIZATION.md) for full Phase 1 verification details.

> **Critical Policy**: Existing migration history (`0001`–`7d88ff16a2f5`) was preserved and no production database was modified or dropped.

---

## 1. Alembic Configuration & Metadata Split

- **Environment File**: `apps/api/alembic/env.py` configures `sqlalchemy.url` from `settings.DATABASE_URL` (`postgresql+asyncpg://...`), uses `async_engine_from_config` with `NullPool`, and sets `version_table_pk=False`.
- **Metadata Imported by Alembic**: `alembic/env.py:10` imports `app.models` (`apps/api/app/models/__init__.py`) — it **never imports `app.db.base`** (`apps/api/app/db/base.py`), which is dead/unimported across the entire codebase.
- **Consequence**:
  - Models imported via `app/models/__init__.py` (plus transitive imports like `ResearchInsight`, `MVPPlan`, `FeatureGroup`, `Feature`, `CompetitorPricing`, `PricingSnapshot`) are tracked by Alembic.
  - **All 13 `module5_*` models** (`module5_mvp`, `module5_feature_extraction`, `module5_prioritization`, `module5_mvp_scope`, `module5_prd`, `module5_reporting`) are **omitted from `alembic/env.py`**, even though their tables still exist in the DB at head `7d88ff16a2f5`.
  - All other `app/modules/*` models and all 9 `app/ml/models/*` models are also omitted from `alembic/env.py`.
- **Out-of-Band DDL Scripts**: `apps/api/create_dataset_tables.py` and `apps/api/create_ml_tables.py` bypass Alembic by calling `Base.metadata.create_all(...)` directly. `apps/api/scratch/fix_migration.py` and `fix_migration2.py` are leftover scripts with hardcoded paths (`d:\ProductForge AI v1\...`).

---

## 2. Migration Chain Integrity (55 Revisions)

- **Head Check**: `alembic heads` -> `7d88ff16a2f5 (head)` (single linear chain, 0 branches, 0 orphan revisions).
- **Clean-DB `upgrade head` Blockers (3 Fatal Errors)**:
  1. **`0024_mvp_foundation.py`**: Calls `op.create_table('features', ...)` even though `0012_feature_matrix.py` already created table `'features'`.
  2. **`0032_module5_prioritization.py`**: Calls `op.create_table('module5_feature_priorities', ...)` even though `0030_module5_mvp.py` already created `'module5_feature_priorities'`.
  3. **`e23fe707955d_research_agent_group_v3.py`**: Calls `op.drop_index(op.f('ix_dataset_uploads_id'), table_name='dataset_uploads')` (and indexes on `dataset_validation_logs`, `processed_datasets`) without `if_exists`, on tables never created by any Alembic migration.

### Complete 55-Migration Summary

| Range | Revisions | Scope & Key Operations | Critical Issues |
|---|---|---|---|
| `0001`–`0005` | `0001_initial` -> `0005_user_profile_expansion` | Core `users`, `organizations`, `memberships`, `projects`, `audit_logs`, `sessions`, `refresh_tokens`, `verification_tokens`, `password_resets`, `organization_invitations`, project soft-delete & user profile fields. | `organizations.owner_id` FK has no `ondelete`. |
| `0006`–`0008` | `0006_idea_validation` -> `0008_val_reports_exp` | `idea_validations`, `validation_reports` + score/status expansions. | `validation_reports` later dropped in `e23fe707955d`; `validation_versions` never created. |
| `0009`–`0016` | `0009_competitor_intelligence` -> `0016_competitive_positioning` | `competitor_analyses`, `competitors`, `competitor_features`, `pricing_data`, `market_gaps`, `competitor_{strengths,weaknesses,ai_features,integrations}`, `feature_matrices`, `features`, `competitor_feature_mappings`, `product_feature_mappings`, `competitor_pricing`, `pricing_analysis`, `pricing_snapshots`, `swot_analyses`, `swot_items`, `positioning_reports`, `competitive_advantages`, `differentiators`, `market_positions`, `competitive_moats`. | Almost all dropped in `e23fe707955d`. |
| `0017` | `0017_knowledge_base` | `knowledge_documents`, `document_chunks`, `ai_conversations`, `ai_messages`. | All 4 dropped in `e23fe707955d` despite live router. |
| `0018`–`0023` | `0018_customer_research` -> `0023_research_insights` | `customer_research`, `personas`, `jtbd`, `user_journeys`, `customer_icps`, `jtbd_reports`, `user_journey_maps`, `user_journey_stages`, `journey_recommendations`, `research_insights`. | Most dropped in `e23fe707955d` (`personas`, `user_journeys`, `research_insights` kept). |
| `0024`–`0029` | `0024_mvp_foundation` -> `0029_prd_generator` | `mvp_plans`, `feature_groups`, `features` (**collision with `0012`**), `feature_extractions`, `extracted_features`, `feature_prioritizations`, `mvp_scopes`, `scope_feature_decisions`, `release_plans`, `releases`, `release_features`, `milestones`, `sprints`, `prd_documents`, `prd_sections`, `prd_exports`. | `0024` fails on clean DB; almost all dropped in `f89ed28d15db` (except `mvp_plans`, which is stripped). |
| `0030`–`0035` | `0030_module5_mvp` -> `0035_module5_reporting` | 13 `module5_*` tables (`module5_mvp_plans`, `module5_feature_candidates`, `module5_feature_priorities` **collision**, `module5_extracted_features`, `module5_priority_runs`, `module5_mvp_scopes`, `module5_mvp_scope_items`, `module5_feature_prds`, `module5_prd_user_stories`, `module5_prd_acceptance_criteria`, `module5_prd_versions`, `module5_reports`, `module5_report_exports`). | `0032` fails on clean DB; all 13 survive at head but are omitted from `alembic/env.py`! |
| `0036`–`0044` | `0036_module6_architecture` -> `0044_module6_architecture_report` | 11 `module6_architecture*` tables. | All 11 dropped in `4dc9004bd5e7` despite live router. |
| `0045` | `0045_ml_infrastructure` | `ml_models`, `ml_predictions`, `prediction_features`, `prediction_history`. | All 4 dropped in `e23fe707955d` despite live ML routers. |
| `0046`–`0050` | `0046_module9_report_foundation` -> `0050_add_report_versions` | `reports`, `report_executive_analyses`, `report_shares`, `report_versions`. | `report_executive_analyses` dropped in `e23fe707955d`. |
| `51` (`41b5e87f9826`) | `agent_validation_report` | Replaces 8 fields on `idea_validations` with `pain_score`, `market_score`, `risk_score`, `validation_score`, `executive_summary`, `strengths`, `risks`, `suggestions`. | Destructive column drops; misses 5 columns present in ORM (`competition_score`, etc.). |
| `52` (`e23fe707955d`) | `research_agent_group_v3` | Creates `icps`, `jtbds`; runs **`DROP TABLE IF EXISTS ... CASCADE` on 38 tables**; destructively alters `users` (`hashed_password`->`password_hash`, drops `username`), `competitors`, `feature_matrices`, `features`, `market_gaps`, `personas`, `pricing_analysis`, `projects`, `sessions`, `user_journeys`. | Crashes on missing `dataset_*` indexes; breaks live routers (`knowledge_base`, `swot`, `positioning`, `pricing`, `ml`, `reports`, `customer_research`, `jtbd`, `journey_mapping`); adds NOT NULL columns without defaults. |
| `53` (`f89ed28d15db`) | `pm_agent_models` | Creates `feature_candidates`, `product_strategies`, `recommendations`, `feature_priorities`, `rice_scores`, `ice_scores`, `moscow_scores`; **drops 15 tables** (`prd_*`, `release_*`, `mvp_scopes`, `feature_extractions`, `feature_prioritizations`, `feature_groups`, `features`); strips 6 columns from `mvp_plans`. | Breaks live `mvp`, `prd`, `prioritization`, `mvp_scope`, `feature_extraction`, `release_planning` routers. |
| `54` (`4dc9004bd5e7`) | `phase10_6_roadmap_architect` | Creates `roadmap_results`, `architecture_results`; **drops all 11 `module6_architecture*` tables**. | Breaks live `module6_architecture` router. |
| `55` (`7d88ff16a2f5`) | `phase10_7_cost_ml_agents` | Creates `cost_estimations`, `startup_predictions`. | Clean additive migration. |

---

## 3. ORM vs. Database Schema Drift at Head (`7d88ff16a2f5`)

1. **Models in `app/models/__init__.py` whose tables DO NOT exist at head**:
   - `ValidationVersion` (`validation_versions`) — **never migrated**.
   - `ReportExecutiveAnalysis` (`report_executive_analyses`) — dropped in `e23fe707955d`.
   - `CompetitorAnalysis` (`competitor_analyses`) & `CompetitorFeature` (`competitor_features`) — dropped in `e23fe707955d`.
   - `CompetitorPricing` (`competitor_pricing`) & `PricingSnapshot` (`pricing_snapshots`) — dropped in `e23fe707955d`.
   - `FeatureGroup` (`feature_groups`) & `Feature` (`mvp_features`) — `feature_groups` dropped in `f89ed28d15db`; `mvp_features` table name never migrated (migration used `features`).
2. **Column Drift on Surviving Tables**:
   - `idea_validations`: ORM defines `competition_score`, `demand_score`, `confidence_score`, `current_version_number`, `detailed_metrics` (none exist in DB).
   - `competitors`: ORM defines `analysis_id`, `target_market` (dropped in `e23fe707955d`).
   - `feature_matrices`: ORM defines `status` (dropped in `e23fe707955d`).
   - `mvp_plans`: ORM defines `organization_id`, `created_by`, `title`, `description`, `status`, `version` (all 6 dropped in `f89ed28d15db`).
   - `pricing_analysis`: ORM defines `median_price`, `market_position`, `generated_at` (dropped in `e23fe707955d`).
3. **Never-Migrated ML Tables**: `ml_explanations` and `ml_feature_importance` (`app/ml/models/__init__.py`).

---

## 4. Data Ownership, Foreign Keys, Indexes, Versioning & Audit Logs

### 4.1 Tenant Ownership Model
- **Direct `organization_id`**: `organizations`, `memberships`, `organization_invitations`, `projects`, `audit_logs` (nullable).
- **Project-scoped only (`project_id` -> `projects.id`)**: `idea_validations`, `reports`, `competitors`, `market_gaps`, `feature_matrices`, `personas`, `icps`, `jtbds`, `user_journeys`, `research_insights`, `mvp_plans`, `roadmap_results`, `architecture_results`, `cost_estimations`, `startup_predictions`, `pricing_analysis`, and `module5_*` root tables.
- **Global (no `organization_id`)**: `users`, `ml_models`.
- **Risk**: Because project-scoped tables lack `organization_id`, PostgreSQL Row-Level Security (RLS) cannot enforce tenant isolation without joins, and every endpoint skipping `Membership` checks allows cross-tenant IDOR by `project_id`.

### 4.2 Foreign Keys & Indexes
- `Organization.owner_id -> users.id` has **no `ondelete`** (defaults to RESTRICT/NO ACTION, blocking user deletion) and **no index**.
- `Membership.user_id` and `Membership.organization_id` have no single-column indexes (only composite `UniqueConstraint("user_id", "organization_id")`, hurting `organization_id`-only lookups).
- Unindexed audit/creator FKs: `Project.created_by`, `Project.updated_by`, `Report.updated_by`, `ReportVersion.created_by`, `ReportShare.created_by`, `ValidationVersion.created_by`, `Membership.invited_by`, `OrganizationInvitation.invited_by`.
- String instead of FK: `PRDDocument.generated_by`, `Module5ExtractedFeature.generated_by`, `Module5PriorityRun.generated_by`.

### 4.3 Versioning & Audit Log Coverage
- **Real DB versioning**: `ReportVersion` (`report_versions`, `0050`) and `Module5PRDVersion` (`module5_prd_versions`, `0034`).
- **ORM-defined, unmigrated**: `ValidationVersion` (`validation_versions`).
- **Fake / JSONB / In-memory**: `RoadmapService` (hardcoded 3 static dicts), `ArchitectService` & `CostService` (JSONB arrays inside report), `VersioningSystem` (`app/agents/state/versioning.py` in-memory dict).
- **AuditLog (`audit_logs`)**:
  - Written by: `auth`, `user_settings`, `organization`, `membership`, `invitation`, `project`, `idea_validation`, `workflow_service`.
  - Missing from: `reports`, `report_shares`, `competitors`, `customer_research`, `pm`/`mvp`, `roadmap`, `architect`, `costs`, `ml`/`predictions`, `module5_*`, RBAC denials, org deletion, account data export.
  - `AuditLog.organization_id` uses `ondelete="CASCADE"`, which erases compliance history if an organization is deleted.
