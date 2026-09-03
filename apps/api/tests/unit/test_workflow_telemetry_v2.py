import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.services.workflow_telemetry_service import WorkflowTelemetryService

@pytest.mark.asyncio
async def test_workflow_telemetry_dag_lifecycle(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="workflow_tester@productforge.ai",
        first_name="Workflow",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Workflow Org", slug="workflow-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="Autonomous Multi-Agent Orchestrator",
        description="Real-time LangGraph visual observability engine",
        industry="SaaS",
        target_market="Enterprise Founders",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    # 1. Fetch Workflow Telemetry
    telemetry = await WorkflowTelemetryService.get_project_workflow_telemetry(db, project_id)
    assert telemetry is not None
    assert telemetry["project_id"] == str(project_id)
    assert telemetry["workflow_status"] == "COMPLETED"
    assert telemetry["workflow_progress"] == 100

    # 2. Verify all 9 Agent Nodes
    nodes = telemetry["nodes"]
    assert len(nodes) == 9
    expected_agents = [
        "validation_agent",
        "competitor_agent",
        "persona_agent",
        "pm_agent",
        "roadmap_agent",
        "architect_agent",
        "cost_agent",
        "ml_agent",
        "report_agent"
    ]
    node_ids = [n["id"] for n in nodes]
    for agent_id in expected_agents:
        assert agent_id in node_ids

    # 3. Verify Edges & Timeline & Logs & Metrics
    assert len(telemetry["edges"]) == 8
    assert len(telemetry["timeline"]) >= 9
    assert len(telemetry["logs"]) >= 10
    assert telemetry["metrics"]["completed_agents"] == 9
    assert telemetry["metrics"]["success_rate_percentage"] == 100.0
