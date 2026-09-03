import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.services.cost_service import CostService

@pytest.mark.asyncio
async def test_cost_engine_service_and_exports(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="cost_tester@productforge.ai",
        first_name="Cost",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Cost Org", slug="cost-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="Financial AI Model",
        description="Autonomous cost & budget predictor",
        industry="FinTech",
        target_market="Founders & CFOs",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    service = CostService(db)

    # 1. Fetch cost estimation (auto-seeds defaults)
    cost = await service.get_cost_estimation(project_id)
    assert cost is not None
    assert cost["estimated_budget"] == 12500.0
    assert cost["timeline_months"] == 4
    assert cost["team_size"] == 2
    assert "categories" in cost
    assert "scenarios" in cost
    assert len(cost["scenarios"]) == 3
    assert "cost_drivers" in cost
    assert "ai_recommendations" in cost
    assert "trends" in cost
    assert "cloud_providers" in cost
    assert "aws" in cost["cloud_providers"]
    assert "gcp" in cost["cloud_providers"]
    assert "azure" in cost["cloud_providers"]
    assert "ai_token_costs" in cost
    assert "assumptions" in cost
    assert "complexity_matrix" in cost

    # 2. Test Deterministic Calculation Engine
    calc_res = await service.calculate_costs(project_id, {"feature_count": 10, "hourly_rate": 50.0, "contingency_percentage": 15.0})
    assert calc_res["status"] == "SUCCESS"
    assert calc_res["total_effort_hours"] == 280.0
    assert calc_res["base_cost"] == 14000.0
    assert calc_res["contingency_amount"] == 2100.0
    assert calc_res["total_development_cost"] == 16100.0

    # 3. Test Scenarios, Versioning, Clone, Restore, Compare
    scenarios = await service.get_scenarios(project_id)
    assert len(scenarios) == 3
    comp_res = await service.compare_scenarios(project_id, "bootstrapped", "startup")
    assert comp_res["budget_delta"] == 6000.0

    versions = await service.get_versions(project_id)
    assert len(versions) >= 3
    clone_res = await service.clone_version(project_id)
    assert clone_res["status"] == "SUCCESS"
    restore_res = await service.restore_version(project_id, "v1-baseline")
    assert restore_res["status"] == "SUCCESS"

    # 4. Update cost estimation
    cost["estimated_budget"] = 15000.0
    updated = await service.update_cost_estimation(project_id, cost)
    assert updated["estimated_budget"] == 15000.0

    # 5. Export cost estimation in Markdown and JSON
    md_export = await service.export_cost_estimation(project_id, "markdown")
    assert "Financial Projections" in md_export
    assert "Cost Breakdown by Category" in md_export
    assert "Growth Scenarios" in md_export

    json_export = await service.export_cost_estimation(project_id, "json")
    assert "estimated_budget" in json_export
