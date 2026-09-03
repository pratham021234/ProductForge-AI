import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.models.idea_validation import IdeaValidation
from app.models.competitor import Competitor, PricingAnalysis, MarketGap
from app.models.persona import Persona, ICP, JTBD
from app.models.pm import MVPPlan
from app.models.roadmap_architect import RoadmapResult, ArchitectureResult
from app.models.cost_estimations import CostEstimation
from app.models.predictions import StartupPrediction
from app.models.report import Report
from app.services.dashboard import dashboard_service

@pytest.mark.asyncio
async def test_dashboard_service_empty_org(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="test_empty@techforge.ai",
        first_name="Test",
        last_name="User",
        password_hash="hashed_pw"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Acme Labs", slug="acme-labs", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    db.add_all([user, org, membership])
    await db.commit()

    overview = await dashboard_service.get_overview(db, organization_id=org_id)
    assert overview.metrics.total_projects == 0
    assert overview.health_score.overall_score == 0
    assert overview.health_score.status == "Incomplete"
    assert overview.modules_progress.total_modules == 9
    assert overview.modules_progress.completed_modules == 0
    assert len(overview.workflow_tracking.stages) == 10

@pytest.mark.asyncio
async def test_dashboard_service_with_active_project(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="alex@techforge.ai",
        first_name="Alex",
        last_name="Dev",
        password_hash="hashed_pw"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="TechForge", slug="techforge", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    db.add_all([user, org, membership])
    await db.flush()

    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI Co-pilot for PMs",
        description="Autonomous product manager assistant",
        industry="SaaS",
        status="Active",
        created_by=user_id
    )
    db.add(project)
    await db.flush()

    # Add Idea Validation
    val = IdeaValidation(
        id=uuid.uuid4(),
        project_id=project_id,
        validation_score=88,
        pain_score=92,
        market_score=85,
        executive_summary="High market viability"
    )
    db.add(val)

    # Add Competitors
    comp1 = Competitor(id=uuid.uuid4(), project_id=project_id, name="Legacy Tool A", category="Incumbent")
    comp2 = Competitor(id=uuid.uuid4(), project_id=project_id, name="Startup B", category="Challenger")
    pricing = PricingAnalysis(id=uuid.uuid4(), project_id=project_id, average_price="$49/mo")
    gap = MarketGap(id=uuid.uuid4(), project_id=project_id, gap="No AI workflow automation", impact="High", opportunity_score=85)
    db.add_all([comp1, comp2, pricing, gap])

    # Add Customer Research
    persona = Persona(id=uuid.uuid4(), project_id=project_id, name="Sarah Senior PM", role="Product Lead")
    icp = ICP(id=uuid.uuid4(), project_id=project_id, title="Mid-market B2B SaaS")
    jtbd = JTBD(id=uuid.uuid4(), project_id=project_id, job="Synthesize user feedback into PRDs", context="Weekly sprints", desired_outcome="Save 8 hours per week")
    db.add_all([persona, icp, jtbd])

    # Add MVP Plan
    mvp = MVPPlan(id=uuid.uuid4(), project_id=project_id)
    db.add(mvp)

    # Add Roadmap & Architecture
    roadmap = RoadmapResult(id=uuid.uuid4(), project_id=project_id, generated_content={"quarters": ["Q1", "Q2"]})
    arch = ArchitectureResult(id=uuid.uuid4(), project_id=project_id, generated_content={"tech_stack": ["Next.js", "FastAPI", "PostgreSQL"]})
    db.add_all([roadmap, arch])

    # Add Cost Estimation
    cost = CostEstimation(
        id=uuid.uuid4(),
        project_id=project_id,
        timeline_months=6,
        team_size=4,
        budget=85000.0,
        cloud_cost=450.0,
        maintenance_cost=800.0,
        risk_buffer=15.0,
        report={"breakdown": "detailed"}
    )
    db.add(cost)

    # Add ML Prediction
    pred = StartupPrediction(
        id=uuid.uuid4(),
        project_id=project_id,
        success_probability=86.5,
        confidence_score=92.0,
        risk_level="Low Risk",
        prediction_details={"market_fit": 0.88},
        model_version="v2.4"
    )
    db.add(pred)

    await db.commit()

    # Query overview
    overview = await dashboard_service.get_overview(db, organization_id=org_id, project_id=project_id)

    # Assertions
    assert overview.metrics.total_projects == 1
    assert overview.metrics.total_competitors == 2
    assert overview.metrics.total_personas == 1
    assert overview.health_score.overall_score >= 80
    assert overview.health_score.status in ["Healthy", "Excellent"]
    assert overview.modules_progress.completed_modules >= 7
    assert len(overview.ai_insights) > 0
    assert overview.active_project_name == "AI Co-pilot for PMs"

    # Check Workflow stages
    assert overview.workflow_tracking.stages[0].status == "Completed"
    assert overview.workflow_tracking.stages[1].status == "Completed" # Validation
