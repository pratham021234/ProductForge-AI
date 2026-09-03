import pytest
import uuid
from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.membership import Membership
from app.models.report import Report
from app.modules.reports.schemas import ReportCreate
from app.modules.reports.services import ReportService
from app.modules.reports.export_service import ExportService
from app.modules.reports.version_service import ReportVersionService

@pytest.mark.asyncio
async def test_reports_engine_lifecycle(db):
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        email="report_tester@productforge.ai",
        first_name="Report",
        last_name="Tester",
        password_hash="hash"
    )
    org_id = uuid.uuid4()
    org = Organization(id=org_id, name="Report Org", slug="report-org", owner_id=user_id)
    membership = Membership(user_id=user_id, organization_id=org_id, role="owner")
    
    project_id = uuid.uuid4()
    project = Project(
        id=project_id,
        organization_id=org_id,
        name="Enterprise SaaS Intelligence",
        description="Autonomous product report synthesizer",
        industry="SaaS",
        target_market="Enterprise Founders",
        status="Active",
        created_by=user_id
    )

    db.add_all([user, org, membership, project])
    await db.commit()

    # 1. Create a Report
    create_dto = ReportCreate(
        name="Q3 Product Strategy Memo",
        title="Comprehensive Venture Intelligence Brief",
        description="Aggregated validation, competitor gap radar, architecture, and cost modeling.",
        tags=["strategy", "investor", "q3"]
    )
    report = await ReportService.create_report(db, project_id, user_id, create_dto)
    assert report is not None
    assert report.name == "Q3 Product Strategy Memo"
    assert report.current_version == 1

    # 2. List Reports
    report_list = await ReportService.list_reports(db, project_id, page=1, size=10)
    assert report_list["total"] >= 1
    assert len(report_list["items"]) >= 1

    # 3. Create Version Snapshot
    version = await ReportVersionService.create_version(
        db=db,
        report=report,
        version_label="v1.0 Baseline",
        change_summary="Initial aggregated report snapshot",
        user_id=user_id
    )
    assert version is not None
    assert version.version_number == 1

    # 4. Export Report
    json_export = ExportService.generate_json(report)
    assert "name" in json_export
    assert json_export["name"] == "Q3 Product Strategy Memo"

    md_export = ExportService.generate_markdown(report)
    assert "Q3 Product Strategy Memo" in md_export
