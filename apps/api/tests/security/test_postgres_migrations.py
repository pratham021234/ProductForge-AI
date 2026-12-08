import os
import uuid
import pytest
import sqlalchemy as sa
from sqlalchemy.ext.asyncio import create_async_engine
from alembic.migration import MigrationContext
from alembic.autogenerate import compare_metadata

import app.db.base  # noqa: F401
from app.db.base_class import Base

TEST_POSTGRES_URL = os.getenv(
    "TEST_POSTGRES_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5432/productforge_phase1_test",
)


@pytest.mark.asyncio
async def test_postgres_migrations_and_schema_parity():
    """
    Verify isolated PostgreSQL test DB is at 0056_phase1_stabilization,
    has zero missing ORM tables/columns, has required FK/tenant indexes,
    and enforces sync_project_organization_id() consistency triggers.
    """
    engine = create_async_engine(TEST_POSTGRES_URL, pool_pre_ping=True)
    try:
        async with engine.connect() as conn:
            ver = (await conn.execute(sa.text("SELECT version_num FROM alembic_version"))).scalar_one()
            assert ver == "0056_phase1_stabilization"

            def _inspect_schema(sync_conn):
                mc = MigrationContext.configure(sync_conn)
                diffs = compare_metadata(mc, Base.metadata)
                inspector = sa.inspect(sync_conn)
                tables = set(inspector.get_table_names())
                mem_indexes = {idx["name"] for idx in inspector.get_indexes("memberships")}
                org_indexes = {idx["name"] for idx in inspector.get_indexes("organizations")}
                iv_indexes = {idx["name"] for idx in inspector.get_indexes("idea_validations")}
                audit_fks = inspector.get_foreign_keys("audit_logs")
                return diffs, tables, mem_indexes, org_indexes, iv_indexes, audit_fks

            diffs, tables, mem_indexes, org_indexes, iv_indexes, audit_fks = await conn.run_sync(
                _inspect_schema
            )

            add_tables = [d for d in diffs if not isinstance(d, list) and d[0] == "add_table"]
            add_cols = [d for d in diffs if not isinstance(d, list) and d[0] == "add_column"]
            assert add_tables == []
            assert add_cols == []
            assert len(tables) >= 110

            assert "ix_memberships_user_id" in mem_indexes
            assert "ix_memberships_organization_id" in mem_indexes
            assert "ix_organizations_owner_id" in org_indexes
            assert "ix_idea_validations_organization_id" in iv_indexes

            org_fk = next(fk for fk in audit_fks if fk["constrained_columns"] == ["organization_id"])
            assert org_fk["options"].get("ondelete") == "SET NULL"

        # Verify sync_project_organization_id() trigger populates and validates organization_id
        async with engine.begin() as conn:
            uid = uuid.uuid4()
            oid1 = uuid.uuid4()
            oid2 = uuid.uuid4()
            pid = uuid.uuid4()
            iv_id = uuid.uuid4()
            await conn.execute(
                sa.text(
                    "INSERT INTO users (id, email, first_name, last_name, password_hash, is_active, is_verified, created_at, updated_at) "
                    "VALUES (:id, :email, 'Pg', 'Test', 'hash', true, true, now(), now())"
                ),
                {"id": uid, "email": f"pg_{uid}@test.io"},
            )
            await conn.execute(
                sa.text(
                    "INSERT INTO organizations (id, name, slug, owner_id, created_at, updated_at) "
                    "VALUES (:id1, 'Pg Org 1', :s1, :uid, now(), now()), (:id2, 'Pg Org 2', :s2, :uid, now(), now())"
                ),
                {"id1": oid1, "s1": f"pg1-{uid}", "id2": oid2, "s2": f"pg2-{uid}", "uid": uid},
            )
            await conn.execute(
                sa.text(
                    "INSERT INTO projects (id, organization_id, created_by, name, status, is_archived, created_at, updated_at) "
                    "VALUES (:pid, :oid1, :uid, 'Pg Project', 'Active', false, now(), now())"
                ),
                {"pid": pid, "oid1": oid1, "uid": uid},
            )
            # Insert IdeaValidation WITHOUT organization_id -> trigger must auto-populate oid1
            await conn.execute(
                sa.text(
                    "INSERT INTO idea_validations (id, project_id, current_version_number, created_at, updated_at) "
                    "VALUES (:iv_id, :pid, 1, now(), now())"
                ),
                {"iv_id": iv_id, "pid": pid},
            )
            synced_org = (
                await conn.execute(
                    sa.text("SELECT organization_id FROM idea_validations WHERE id = :iv_id"),
                    {"iv_id": iv_id},
                )
            ).scalar_one()
            assert synced_org == oid1

            # Mismatched organization_id must fail at DB trigger level
            with pytest.raises(Exception):
                await conn.execute(
                    sa.text(
                        "INSERT INTO idea_validations (id, project_id, organization_id, current_version_number, created_at, updated_at) "
                        "VALUES (:iv2, :pid, :oid2, 1, now(), now())"
                    ),
                    {"iv2": uuid.uuid4(), "pid": pid, "oid2": oid2},
                )
            await conn.rollback()
    finally:
        await engine.dispose()
