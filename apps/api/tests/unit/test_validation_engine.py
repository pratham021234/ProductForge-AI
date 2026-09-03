import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.models.idea_validation import IdeaValidation, ValidationVersion
from app.services.idea_validation import IdeaValidationService
from app.schemas.idea_validation import RegenerateValidationRequest

@pytest.mark.asyncio
async def test_idea_validation_service_full_lifecycle(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="founder_val@productforge.ai",
        first_name="Val",
        last_name="Founder",
        password_hash="pw_hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Validation Labs", slug="val-labs", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI Data Agent",
        description="Autonomous SQL & reporting agent",
        industry="Data",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    service = IdeaValidationService(db)

    # 1. Get initial validation (auto-generates v1)
    val_v1 = await service.get_validation(project_id)
    assert val_v1 is not None
    assert val_v1.current_version_number == 1
    assert val_v1.score_breakdown is not None
    assert len(val_v1.score_breakdown.metrics) == 6
    assert val_v1.validation_score >= 70

    # 2. Regenerate with Deep Research Mode (creates v2)
    req = RegenerateValidationRequest(
        mode="deep",
        idea_title="AI Data Agent Enterprise",
        industry="Enterprise Data",
        target_users="Data Engineers & VP Analytics",
        problem_description="Manual SQL querying takes days for non-technical teams",
        notes="Focus on SOC2 compliance"
    )
    val_v2 = await service.analyze_idea(project_id, request=req, user_id=user_id)
    assert val_v2.current_version_number == 2
    assert val_v2.confidence_score >= 0.95
    assert len(val_v2.recent_versions) >= 2

    # 3. List Versions
    versions_list = await service.list_versions(project_id, page=1, size=10)
    assert versions_list.total == 2
    assert len(versions_list.items) == 2

    # 4. Compare Versions (v1 vs v2)
    comparison = await service.compare_versions(project_id)
    assert comparison.source_version.version_number == 1
    assert comparison.target_version.version_number == 2
    assert "validation_score" in comparison.score_deltas
    assert "risk_score" in comparison.score_deltas

    # 5. Trends
    trends = await service.get_trends(project_id)
    assert trends.total_versions == 2
    assert len(trends.points) == 2
    assert trends.points[0].version == 1
    assert trends.points[1].version == 2

    # 6. Restore Version 1
    v1_id = comparison.source_version.id
    restored = await service.restore_version(project_id, v1_id, user_id=user_id)
    assert restored.current_version_number == 1
