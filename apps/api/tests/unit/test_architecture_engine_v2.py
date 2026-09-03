import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.services.architect_service import ArchitectService

@pytest.mark.asyncio
async def test_architecture_engine_service_and_exports(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="arch_tester@productforge.ai",
        first_name="Arch",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Arch Org", slug="arch-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="Cloud Architecture AI",
        description="Autonomous system blueprint engine",
        industry="SaaS",
        target_market="Developers & CTOs",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    service = ArchitectService(db)

    # 1. Fetch architecture (triggers auto-seeding)
    arch = await service.get_architecture(project_id)
    assert arch is not None
    assert arch["architecture_score"] >= 90
    assert "tech_stack" in arch
    assert "database_tables" in arch
    assert "api_endpoints" in arch
    assert "er_diagram" in arch
    assert "system_architecture" in arch
    assert "sql_schema" in arch
    assert "security_architecture" in arch
    assert "scalability_architecture" in arch
    assert "deployment_architecture" in arch
    assert "alternatives" in arch
    assert "risks" in arch
    assert "technical_complexity" in arch
    assert len(arch["database_tables"]) >= 4
    assert len(arch["api_endpoints"]) >= 3

    # 2. Granular Artifact Retrieval
    artifacts = await service.get_artifacts(project_id)
    assert "tech_stack" in artifacts
    assert "sql_schema" in artifacts
    assert "security_architecture" in artifacts

    sql_ddl = await service.get_sql(project_id)
    assert "CREATE TABLE IF NOT EXISTS users" in sql_ddl
    assert "CREATE TABLE IF NOT EXISTS projects" in sql_ddl

    diagrams = await service.get_diagrams(project_id)
    assert "erDiagram" in diagrams["er_diagram"]
    assert "graph TD" in diagrams["system_architecture"]

    openapi = await service.get_openapi(project_id)
    assert openapi["openapi"] == "3.0.3"
    assert len(openapi["paths"]) >= 3

    # 3. Versioning, Clone, Restore, Compare
    versions = await service.get_versions(project_id)
    assert len(versions) >= 3
    clone_res = await service.clone_version(project_id)
    assert clone_res["status"] == "SUCCESS"
    restore_res = await service.restore_version(project_id, "v1.0")
    assert restore_res["status"] == "SUCCESS"
    compare_res = await service.compare_versions(project_id, "v1.0", "v2.0")
    assert len(compare_res["changes"]) >= 2

    # 4. Update architecture
    arch["architecture_score"] = 96
    updated = await service.update_architecture(project_id, arch)
    assert updated["architecture_score"] == 96

    # 5. Export architecture in Markdown, OpenAPI, and SQL
    md_export = await service.export_architecture(project_id, "markdown")
    assert "System Architecture Blueprint" in md_export
    assert "Entity Relationship Diagram" in md_export

    openapi_export = await service.export_architecture(project_id, "openapi")
    assert "openapi" in openapi_export
    assert "paths" in openapi_export

    sql_export = await service.export_architecture(project_id, "sql")
    assert "CREATE TABLE" in sql_export
