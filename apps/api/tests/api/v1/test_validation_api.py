import pytest
import uuid
from httpx import AsyncClient, ASGITransport
from fastapi import FastAPI
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.api.v1.idea_validation import router as validation_router

test_app = FastAPI()
test_app.include_router(validation_router, prefix="/api/v1")

@pytest.mark.asyncio
async def test_validation_router_endpoints(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="alex_val@productforge.ai",
        first_name="Alex",
        last_name="Validator",
        password_hash="pw_hash",
        is_active=True
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Val Corp", slug="val-corp", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="AI Marketing Agent",
        description="Autonomous content generation",
        industry="Marketing",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    from app.dependencies.auth import get_current_user
    from app.db.session import get_db

    async def override_get_db():
        yield db

    async def override_get_current_user():
        return user

    test_app.dependency_overrides[get_db] = override_get_db
    test_app.dependency_overrides[get_current_user] = override_get_current_user

    transport = ASGITransport(app=test_app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. GET validation
        res = await ac.get(f"/api/v1/projects/{project_id}/validation")
        assert res.status_code == 200
        data = res.json()
        assert data["validation_score"] is not None
        assert len(data["score_breakdown"]["metrics"]) == 6

        # 2. POST analyze (regenerate)
        res_regen = await ac.post(
            f"/api/v1/projects/{project_id}/validation/analyze",
            json={"mode": "standard", "notes": "Target Enterprise Tier"}
        )
        assert res_regen.status_code == 200
        regen_data = res_regen.json()
        assert regen_data["current_version_number"] == 2

        # 3. GET versions
        res_vers = await ac.get(f"/api/v1/projects/{project_id}/validation/versions")
        assert res_vers.status_code == 200
        vers_data = res_vers.json()
        assert vers_data["total"] >= 2

        # 4. GET comparison
        res_comp = await ac.get(f"/api/v1/projects/{project_id}/validation/compare")
        assert res_comp.status_code == 200
        comp_data = res_comp.json()
        assert "score_deltas" in comp_data

        # 5. GET trends
        res_trends = await ac.get(f"/api/v1/projects/{project_id}/validation/trends")
        assert res_trends.status_code == 200
        trends_data = res_trends.json()
        assert trends_data["total_versions"] >= 2

    test_app.dependency_overrides.clear()
