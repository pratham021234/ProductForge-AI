import pytest
import uuid
from httpx import AsyncClient, ASGITransport
from fastapi import FastAPI
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.models.idea_validation import IdeaValidation
from app.api.v1.dashboard import router as dashboard_router

# Create focused test app to avoid loading optional third-party agent dependencies
test_app = FastAPI()
test_app.include_router(dashboard_router, prefix="/api/v1")

@pytest.mark.asyncio
async def test_dashboard_api_overview_endpoint(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="founder@productforge.ai",
        first_name="Jordan",
        last_name="Founder",
        password_hash="pw_hash",
        is_active=True
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="NextGen AI", slug="nextgen-ai", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI Video Generator",
        description="Text-to-video for marketing",
        industry="Media",
        status="Active",
        created_by=user_id
    )
    val = IdeaValidation(
        id=uuid.uuid4(),
        project_id=project_id,
        validation_score=92,
        pain_score=90,
        market_score=94
    )

    db.add_all([user, org, membership, project, val])
    await db.commit()

    # Override authentication dependencies for testing
    from app.dependencies.auth import get_current_user
    from app.dependencies.rbac import get_membership
    from app.db.session import get_db

    async def override_get_db():
        yield db

    async def override_get_current_user():
        return user

    async def override_get_membership():
        return membership

    test_app.dependency_overrides[get_db] = override_get_db
    test_app.dependency_overrides[get_current_user] = override_get_current_user
    test_app.dependency_overrides[get_membership] = override_get_membership

    transport = ASGITransport(app=test_app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Test Overview
        res = await ac.get(f"/api/v1/dashboard/overview?organization_id={org_id}&project_id={project_id}")
        assert res.status_code == 200
        data = res.json()
        assert data["metrics"]["total_projects"] == 1
        assert data["health_score"]["overall_score"] > 0
        assert data["modules_progress"]["total_modules"] == 9
        assert len(data["workflow_tracking"]["stages"]) == 10
        assert len(data["ai_insights"]) > 0

        # 2. Test Health Score
        res_health = await ac.get(f"/api/v1/dashboard/health-score?organization_id={org_id}&project_id={project_id}")
        assert res_health.status_code == 200
        assert "overall_score" in res_health.json()

        # 3. Test Modules Progress
        res_mods = await ac.get(f"/api/v1/dashboard/modules-progress?organization_id={org_id}&project_id={project_id}")
        assert res_mods.status_code == 200
        assert res_mods.json()["total_modules"] == 9

        # 4. Test Workflow Tracking
        res_wf = await ac.get(f"/api/v1/dashboard/workflow?organization_id={org_id}&project_id={project_id}")
        assert res_wf.status_code == 200
        assert len(res_wf.json()["stages"]) == 10

        # 5. Test Activities Feed
        res_act = await ac.get(f"/api/v1/dashboard/activities?organization_id={org_id}&category=all&page=1&size=10")
        assert res_act.status_code == 200
        assert "items" in res_act.json()

        # 6. Test AI Insights
        res_ins = await ac.get(f"/api/v1/dashboard/insights?organization_id={org_id}&project_id={project_id}")
        assert res_ins.status_code == 200
        assert isinstance(res_ins.json(), list)

        # 7. Test Quick Action
        res_action = await ac.post(
            f"/api/v1/dashboard/quick-action?organization_id={org_id}",
            json={"action_type": "generate_personas", "project_id": str(project_id)}
        )
        assert res_action.status_code == 200
        assert res_action.json()["success"] is True

        # 8. Test Dismiss Insight
        res_dismiss = await ac.post(
            f"/api/v1/dashboard/insights/dismiss?organization_id={org_id}",
            json={"insight_id": "ins-persona-gap", "project_id": str(project_id)}
        )
        assert res_dismiss.status_code == 200
        assert res_dismiss.json()["success"] is True

    test_app.dependency_overrides.clear()
