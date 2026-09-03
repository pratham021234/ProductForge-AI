import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.modules.customer_research.service import customer_research_service
from app.modules.customer_research.schemas import PersonaCreate, PersonaUpdate

@pytest.mark.asyncio
async def test_customer_research_persona_crud_and_comparison(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="research_tester@productforge.ai",
        first_name="Research",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Research Org", slug="research-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI Growth Copilot",
        description="Autonomous customer acquisition tool",
        industry="SaaS",
        target_market="Product Managers & Founders",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    # 1. Initialize research (triggers auto-seed of personas)
    research = await customer_research_service.initialize_research(
        db, project_id=project_id, current_user_id=user_id
    )
    assert len(research.personas) >= 3

    # 2. Add custom persona
    custom_p = await customer_research_service.add_persona(
        db,
        project_id=project_id,
        payload=PersonaCreate(
            name="Custom Persona A",
            role="Growth Lead",
            age_range="25-35",
            goals=["Optimize funnel conversion", "Reduce CAC"],
            pain_points=["Attribution opacity"],
            motivations=["High growth"],
            preferred_tools=["Mixpanel", "HubSpot"]
        )
    )
    assert custom_p.name == "Custom Persona A"

    # 3. Update persona
    updated_p = await customer_research_service.update_persona(
        db,
        project_id=project_id,
        persona_id=custom_p.id,
        payload=PersonaUpdate(
            role="Senior Head of Growth",
            goals=["Scale ARR to $5M"]
        )
    )
    assert updated_p.role == "Senior Head of Growth"
    assert updated_p.goals == ["Scale ARR to $5M"]

    # 4. Duplicate persona
    copy_p = await customer_research_service.duplicate_persona(
        db,
        project_id=project_id,
        persona_id=custom_p.id
    )
    assert "Copy" in copy_p.name

    # 5. Persona Comparison
    comparison = await customer_research_service.compare_personas(
        db,
        project_id=project_id,
        persona_ids=[custom_p.id, copy_p.id]
    )
    assert len(comparison.personas) == 2
    assert len(comparison.radar_data) == 5
    assert len(comparison.categories) >= 3
    assert comparison.insights.recommended_strategy != ""
