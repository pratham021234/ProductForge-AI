import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.services.competitor_research_service import CompetitorResearchService

@pytest.mark.asyncio
async def test_competitor_comparison_service(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="comp_tester@productforge.ai",
        first_name="Comp",
        last_name="Tester",
        password_hash="pw_hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Comp Corp", slug="comp-corp", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI Sales Copilot",
        description="Autonomous sales pipeline tool",
        industry="SaaS",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    service = CompetitorResearchService(db)

    # 1. Get competitor analysis (triggers auto-seed)
    analysis = await service.get_competitor_analysis(project_id)
    assert len(analysis["competitors"]) >= 3
    assert analysis["pricing_analysis"] is not None
    assert len(analysis["feature_matrix"]) >= 3
    assert len(analysis["market_gaps"]) >= 3

    # 2. Get comparison across competitors
    comparison = await service.get_competitor_comparison(project_id)
    assert len(comparison.competitors) >= 3
    assert len(comparison.features) >= 3
    assert len(comparison.pricing) >= 3
    assert len(comparison.swot) >= 3
    assert comparison.ai_recommendation.best_overall != ""
    assert comparison.ai_recommendation.market_opportunity != ""
