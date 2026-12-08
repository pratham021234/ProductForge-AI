# ProductForge AI — Database Stabilization Report (Phase 1)

## 1. Root Causes Resolved

During Phase 0, clean-database `alembic upgrade head` failed and drifted from SQLAlchemy metadata due to:
1. **`alembic_version.version_num` `VARCHAR(32)` overflow**: Revisions `0039_module6_architecture_er_diagram` (37 chars), `0041_module6_architecture_system_spec` (37 chars), and `0042_module6_architecture_infrastructure` (40 chars) exceeded Alembic's default `VARCHAR(32)` column.
2. **Duplicate table creation (`0024` vs `0012`)**: `0024_mvp_foundation.py` attempted to create `features`, colliding with `0012_feature_matrix.py`, while `mvp/models.py` and `0026`–`0028` ORM models expected `mvp_features`.
3. **Duplicate table creation (`0030` vs `0032`)**: `0030_module5_mvp.py` created `module5_feature_priorities`, colliding with `0032_module5_prioritization.py`, while `module5_mvp/models.py` expected `module5_mvp_feature_priorities`.
4. **Unguarded index drops (`e23fe707955d`)**: Dropped indexes on `dataset_uploads`, `dataset_validation_logs`, and `processed_datasets` without `IF EXISTS` even though those tables were never created in Alembic.
5. **Metadata registration split**: `alembic/env.py` imported only `app.models` (43 tables) instead of `app.db.base` (110 tables).
6. **Dropped active tables & column drift**: Revisions `41b5e87f9826`, `e23fe707955d`, `f89ed28d15db`, and `4dc9004bd5e7` dropped 64 tables still referenced by active routers/ORM models (`report_executive_analyses`, `ml_*`, `knowledge_*`, `swot_*`, `positioning_*`, `customer_research`, `module6_architecture*`, etc.), and `validation_versions` / `ml_explanations` / `ml_feature_importance` were never migrated.

## 2. Non-Destructive Fixes Implemented

1. **Unified Metadata (`apps/api/app/db/base.py` & `apps/api/alembic/env.py`)**:
   - `app/db/base.py` now imports `app.models` plus all module and ML models (110 tables total, resolving `Module5FeaturePriority` alias collision).
   - `alembic/env.py` imports `app.db.base` and widens `alembic_version.version_num` to `VARCHAR(128)` on PostgreSQL before running migrations.
2. **Clean-DB Compatibility Preserving History (`0024`, `0026`–`0028`, `0030`, `e23fe707955d`)**:
   - Preserved every revision ID and `down_revision` pointer (`0001_initial` through `7d88ff16a2f5`).
   - `0024_mvp_foundation.py` creates `mvp_features` (`0026`–`0028` FK updated to `mvp_features.id`); `0030_module5_mvp.py` creates `module5_mvp_feature_priorities`; `e23fe707955d` uses `DROP INDEX IF EXISTS` for out-of-band dataset tables.
3. **Forward-Only Stabilization Migration (`0056_phase1_stabilization.py`, `down_revision = '7d88ff16a2f5'`)**:
   - Idempotently reconciles all missing ORM tables and 40 drifted columns without dropping any existing tables or data.
   - Adds `refresh_tokens` rotation columns (`session_id`, `family_id`, `replaced_by_id`).
   - Adds `organization_id`, FK, index, backfill, and PostgreSQL `sync_project_organization_id()` trigger to 16 tenant-owned tables.
   - Adds missing indexes on `organizations.owner_id`, `memberships.user_id`, `memberships.organization_id`, `projects.created_by`, `projects.updated_by`.
   - Changes `audit_logs.organization_id` FK to `ON DELETE SET NULL` and `organizations.owner_id` FK to `ON DELETE RESTRICT`.

## 3. PostgreSQL Verification Results

Verified against isolated PostgreSQL 16.14 database `productforge_phase1_test`:
- Clean DB creation -> `alembic upgrade head` (`0001_initial` -> `0056_phase1_stabilization`): **Succeeded**.
- `alembic downgrade -1` -> `alembic upgrade head`: **Succeeded**.
- `alembic.autogenerate.compare_metadata` against all 110 ORM models: **`add_table remaining: 0`**, **`add_column remaining: 0`**.
- `tests/security/test_postgres_migrations.py`: **Passed** (verified head revision, indexes, `audit_logs` `SET NULL` FK, and `sync_project_organization_id()` trigger auto-population & cross-org rejection).
