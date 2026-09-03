import pytest
import pytest_asyncio
import uuid
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import status

from app.models.project import Project
from app.models.report import Report
from app.models.idea_validation import IdeaValidation
from app.modules.reports.schemas import ReportStatus

@pytest_asyncio.fixture
async def sample_project_with_validation(db_session: AsyncSession, test_organization, test_user):
    # Project
    project = Project(
        name="Test Startup",
        description="A project for testing report aggregation",
        organization_id=test_organization.id,
        created_by=test_user.id
    )
    db_session.add(project)
    await db_session.flush()

    # Module 1 Output
    validation = IdeaValidation(
        project_id=project.id,
        validation_score=85,
        market_score=80,
        pain_score=90,
        demand_score=85,
        competition_score=75,
        risk_score=20,
        executive_summary="Strong SaaS potential"
    )
    db_session.add(validation)
    
    # Empty Report
    report = Report(
        project_id=project.id,
        name="Aggregated Report Test",
        title="Full Intelligence",
        status=ReportStatus.DRAFT.value,
        metadata_={},
        sections={},
        created_by=test_user.id
    )
    db_session.add(report)
    
    await db_session.commit()
    await db_session.refresh(project)
    await db_session.refresh(report)
    return project, report

@pytest.mark.asyncio
async def test_aggregate_partial_report(authorized_client: AsyncClient, sample_project_with_validation):
    project, report = sample_project_with_validation
    
    # Trigger aggregation
    response = await authorized_client.post(f"/api/v1/projects/{project.id}/reports/{report.id}/aggregate")
    assert response.status_code == status.HTTP_200_OK
    
    data = response.json()
    assert data["status"] == "PARTIAL" # Since only Module 1 is present, the rest are missing
    assert data["completion_percentage"] > 0
    assert data["completion_percentage"] < 100
    
    # Check sections
    sections = data["sections"]
    
    # Idea validation should be available
    assert sections["idea_validation"]["status"] == "available"
    assert sections["idea_validation"]["startup_idea"] == "Test Startup"
    
    # Competitor should be unavailable
    assert sections["competitor_intelligence"]["status"] == "unavailable"
    
    # Cost Estimation should be explicitly unavailable
    assert sections["cost_estimation"]["status"] == "unavailable"
    
    # Executive Summary should be pending
    assert sections["executive_summary"]["status"] == "pending"
    assert sections["executive_summary"]["source_module"] == "module_9"
