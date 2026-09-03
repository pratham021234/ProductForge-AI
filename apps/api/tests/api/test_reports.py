import pytest
import pytest_asyncio
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import status

from app.models.project import Project
from app.models.report import Report
from app.modules.reports.schemas import ReportStatus

@pytest_asyncio.fixture
async def sample_project(db_session: AsyncSession, test_organization, test_user):
    project = Project(
        name="Test Report Project",
        description="A project for testing reports",
        organization_id=test_organization.id,
        created_by=test_user.id
    )
    db_session.add(project)
    await db_session.commit()
    await db_session.refresh(project)
    return project

@pytest.mark.asyncio
async def test_create_report(async_client: AsyncClient, authorized_client: AsyncClient, sample_project: Project):
    response = await authorized_client.post(
        f"/api/v1/projects/{sample_project.id}/reports",
        json={
            "name": "Integration Report",
            "title": "Comprehensive Intelligence",
            "description": "Auto-generated report"
        }
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["name"] == "Integration Report"
    assert data["title"] == "Comprehensive Intelligence"
    assert data["status"] == ReportStatus.DRAFT.value
    assert data["current_version"] == 1
    
    # Store ID for next tests
    report_id = data["id"]
    
    # Test GET Report
    response = await authorized_client.get(f"/api/v1/projects/{sample_project.id}/reports/{report_id}")
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["id"] == report_id

    # Test Update Status to GENERATING
    response = await authorized_client.patch(
        f"/api/v1/projects/{sample_project.id}/reports/{report_id}/status",
        json={"status": "GENERATING"}
    )
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == "GENERATING"

    # Test Invalid Transition (DRAFT from GENERATING) - Should fail based on our rules, or wait, is GENERATING -> DRAFT allowed? No.
    response = await authorized_client.patch(
        f"/api/v1/projects/{sample_project.id}/reports/{report_id}/status",
        json={"status": "DRAFT"}
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST

    # Test Update Status to COMPLETED
    response = await authorized_client.patch(
        f"/api/v1/projects/{sample_project.id}/reports/{report_id}/status",
        json={"status": "COMPLETED"}
    )
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == "COMPLETED"

    # Test Delete
    response = await authorized_client.delete(f"/api/v1/projects/{sample_project.id}/reports/{report_id}")
    assert response.status_code == status.HTTP_204_NO_CONTENT
