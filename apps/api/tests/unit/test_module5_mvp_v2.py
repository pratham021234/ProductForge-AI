import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.modules.module5_visualization.service import module5_visualization_service
from app.modules.module5_prioritization.service import module5_prioritization_service
from app.modules.module5_prioritization.schemas import Module5PriorityUpdate

@pytest.mark.asyncio
async def test_module5_mvp_visualization_and_prioritization(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="mvp_tester@productforge.ai",
        first_name="MVP",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="MVP Org", slug="mvp-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI MVP Builder",
        description="Autonomous prioritization engine",
        industry="SaaS",
        target_market="Developers & PMs",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    # 1. Fetch visualization data (triggers auto-seeding)
    vis_data = await module5_visualization_service.get_visualization_data(db, project_id)
    assert vis_data.metrics.total_features >= 8
    assert vis_data.metrics.must_have_count >= 3
    assert len(vis_data.features) >= 8

    # Verify dependency links and fields exist
    first_feat = vis_data.features[0]
    assert hasattr(first_feat, "dependencies")
    assert hasattr(first_feat, "blocks")
    assert hasattr(first_feat, "status")

    # 2. Test updating a feature's priority and MoSCoW category
    updated = await module5_prioritization_service.update_priority(
        db,
        feature_id=first_feat.id,
        update_data=Module5PriorityUpdate(
            moscow_category="Should Have",
            rice_reach=95.0,
            rice_impact=8.0,
            rice_confidence=0.9,
            rice_effort=3.0,
        )
    )
    assert updated.moscow_category == "Should Have"
    assert updated.rice_reach == 95.0
    assert updated.rice_score > 0
