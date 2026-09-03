import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import status

from app.models.project import Project
from app.models.report import Report
from app.models.report_executive_analysis import ReportExecutiveAnalysis
from app.modules.reports.schemas import ReportStatus

@pytest_asyncio.fixture
async def sample_project_with_report(db_session: AsyncSession, test_organization, test_user):
    project = Project(
        name="Exec Test Project",
        description="A project for testing executive analysis",
        organization_id=test_organization.id,
        created_by=test_user.id
    )
    db_session.add(project)
    await db_session.flush()

    report = Report(
        project_id=project.id,
        name="Exec Report Test",
        title="Full Intelligence",
        status=ReportStatus.COMPLETED.value,
        metadata_={},
        sections={
            "idea_validation": {"status": "available"}
        },
        created_by=test_user.id
    )
    db_session.add(report)
    await db_session.commit()
    await db_session.refresh(project)
    await db_session.refresh(report)
    return project, report

@pytest.mark.asyncio
async def test_generate_executive_analysis(authorized_client: AsyncClient, sample_project_with_report):
    project, report = sample_project_with_report
    
    response = await authorized_client.post(f"/api/v1/projects/{project.id}/reports/{report.id}/executive-analysis")
    assert response.status_code == status.HTTP_200_OK
    
    data = response.json()
    assert data["generation_status"] == "PENDING"
    assert data["report_id"] == str(report.id)

@pytest.mark.asyncio
async def test_get_executive_analysis(authorized_client: AsyncClient, db_session: AsyncSession, sample_project_with_report):
    project, report = sample_project_with_report
    
    # Pre-seed analysis record
    analysis = ReportExecutiveAnalysis(
        report_id=report.id,
        generation_status="COMPLETED",
        overall_score=85,
        decision="PROCEED",
        executive_summary="Testing DB schema"
    )
    db_session.add(analysis)
    await db_session.commit()
    
    response = await authorized_client.get(f"/api/v1/projects/{project.id}/reports/{report.id}/executive-analysis")
    assert response.status_code == status.HTTP_200_OK
    
    data = response.json()
    assert data["overall_score"] == 85
    assert data["decision"] == "PROCEED"
    assert data["executive_summary"] == "Testing DB schema"
