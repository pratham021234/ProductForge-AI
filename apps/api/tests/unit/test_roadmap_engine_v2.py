import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.services.roadmap_service import RoadmapService

@pytest.mark.asyncio
async def test_roadmap_engine_service_and_exports(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="roadmap_tester@productforge.ai",
        first_name="Roadmap",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Roadmap Org", slug="roadmap-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="Roadmap AI Platform",
        description="Strategic release and Gantt planner",
        industry="SaaS",
        target_market="Product Managers",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    service = RoadmapService(db)

    # 1. Fetch roadmap (triggers auto-seeding)
    roadmap = await service.get_roadmap(project_id)
    assert roadmap is not None
    assert roadmap["roadmap_health_score"] >= 80
    assert len(roadmap["quarters"]) == 4
    assert len(roadmap["sprints"]) >= 3
    assert len(roadmap["milestones"]) >= 3
    assert len(roadmap["releases"]) >= 3

    # 2. Test Sprints, Milestones, Dependencies, Releases
    sprints = await service.get_sprints(project_id)
    assert len(sprints) >= 3
    milestones = await service.get_milestones(project_id)
    assert len(milestones) >= 3
    dependencies = await service.get_dependencies(project_id)
    assert len(dependencies) >= 3
    releases = await service.get_releases(project_id)
    assert len(releases) >= 3

    # 3. Test Versioning, Clone, Restore
    versions = await service.get_versions(project_id)
    assert len(versions) >= 3
    clone_res = await service.clone_version(project_id)
    assert clone_res["status"] == "SUCCESS"
    restore_res = await service.restore_version(project_id, "v1-baseline")
    assert restore_res["status"] == "SUCCESS"

    # 4. Update roadmap
    roadmap["roadmap_health_score"] = 95
    updated = await service.update_roadmap(project_id, roadmap)
    assert updated["roadmap_health_score"] == 95

    # 5. Export roadmap in Markdown
    md_export = await service.export_roadmap(project_id, "markdown")
    assert "Product Roadmap" in md_export
    assert "Quarterly Roadmap" in md_export
