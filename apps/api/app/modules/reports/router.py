import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Any

from app.db.session import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.models.project import Project
from sqlalchemy import select

from app.modules.reports.schemas import (
    ReportCreate, ReportUpdate, ReportStatusUpdate,
    ReportResponse, ReportListResponse
)
from app.modules.reports.services import ReportService
from app.modules.reports.aggregation_service import ReportAggregationService
from app.modules.reports.executive_schemas import ExecutiveAnalysisResponse
from app.modules.reports.executive_service import ExecutiveAnalysisService
from app.modules.reports.export_service import ExportService
from app.modules.reports.version_service import ReportVersionService
from fastapi.responses import JSONResponse, PlainTextResponse, Response
import secrets
from pydantic import BaseModel

router = APIRouter(prefix="/projects/{project_id}/reports", tags=["reports"])

async def verify_project_access(project_id: uuid.UUID, db: AsyncSession, current_user: User):
    """Dependency to verify user has access to the project."""
    # Note: In a full app, this would check org membership and project ownership.
    # We ensure project exists.
    stmt = select(Project).where(Project.id == project_id)
    result = await db.execute(stmt)
    project = result.scalars().first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Assuming user is authorized if they belong to the organization or created the project
    from app.models.membership import Membership
    stmt_m = select(Membership.organization_id).where(Membership.user_id == current_user.id)
    res_m = await db.execute(stmt_m)
    org_ids = [row[0] for row in res_m.all()]
    if project.organization_id not in org_ids and project.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this project")
    return project

@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def create_report(
    project_id: uuid.UUID,
    data: ReportCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Create a new report in DRAFT state."""
    await verify_project_access(project_id, db, current_user)
    return await ReportService.create_report(db, project_id, current_user.id, data)

@router.get("", response_model=ReportListResponse)
async def list_reports(
    project_id: uuid.UUID,
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """List all reports for a project."""
    await verify_project_access(project_id, db, current_user)
    return await ReportService.list_reports(db, project_id, page, size)

@router.get("/{report_id}", response_model=ReportResponse)
async def get_report(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Retrieve a report's details."""
    await verify_project_access(project_id, db, current_user)
    return await ReportService.get_report(db, project_id, report_id)

@router.patch("/{report_id}", response_model=ReportResponse)
async def update_report(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    data: ReportUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Update report metadata. Status cannot be updated here."""
    await verify_project_access(project_id, db, current_user)
    return await ReportService.update_report(db, project_id, report_id, data, current_user.id)

@router.patch("/{report_id}/status", response_model=ReportResponse)
async def update_report_status(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    data: ReportStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Transition report status (DRAFT -> GENERATING -> COMPLETED/FAILED)."""
    await verify_project_access(project_id, db, current_user)
    return await ReportService.update_status(db, project_id, report_id, data, current_user.id)

@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_report(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> None:
    """Delete a report."""
    await verify_project_access(project_id, db, current_user)
    await ReportService.delete_report(db, project_id, report_id)

class SectionUpdateRequest(BaseModel):
    data: dict

@router.patch("/{report_id}/sections/{section_key}", response_model=ReportResponse)
async def update_report_section(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    section_key: str,
    req: SectionUpdateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Human editing endpoint. Updates a specific section and creates a new version snapshot."""
    await verify_project_access(project_id, db, current_user)
    report = await ReportService.get_report(db, project_id, report_id)
    
    # Update the section in the active draft
    if not report.sections:
        report.sections = {}
        
    current_sections = report.sections.copy()
    if section_key not in current_sections:
        current_sections[section_key] = {"status": "available", "data": {}}
        
    current_sections[section_key]["data"] = req.data
    report.sections = current_sections
    report.updated_by = current_user.id
    await db.commit()
    await db.refresh(report)
    
    # Snapshot the edit
    await ReportVersionService.create_version(
        db=db,
        report=report,
        version_label="Manual Edit",
        change_summary=f"Human edited section: {section_key}",
        user_id=current_user.id
    )
    
    return report

@router.post("/{report_id}/aggregate", response_model=ReportResponse)
async def aggregate_report(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Trigger the aggregation of Module 1-8 outputs into this report snapshot."""
    await verify_project_access(project_id, db, current_user)
    return await ReportAggregationService.aggregate_report(db, project_id, report_id, current_user.id)


@router.get("/{report_id}/executive-analysis", response_model=ExecutiveAnalysisResponse)
async def get_executive_analysis(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Get the executive analysis for a report."""
    await verify_project_access(project_id, db, current_user)
    analysis = await ExecutiveAnalysisService.get_analysis(db, report_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Executive analysis not found for this report")
    return analysis


@router.post("/{report_id}/executive-analysis", response_model=ExecutiveAnalysisResponse)
async def generate_executive_analysis(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Trigger the generation of the executive analysis in the background."""
    await verify_project_access(project_id, db, current_user)
    
    # Mark or create analysis record as PENDING
    analysis = await ExecutiveAnalysisService.get_or_create_analysis_record(db, report_id)
    
    # Dispatch background task
    background_tasks.add_task(
        ExecutiveAnalysisService.generate_executive_analysis_background,
        report_id=report_id
    )
    
    return analysis

@router.get("/{report_id}/export/json")
async def export_json(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Export the report as structured JSON."""
    await verify_project_access(project_id, db, current_user)
    report = await ReportService.get_report(db, project_id, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    export_data = ExportService.generate_json(report)
    return JSONResponse(
        content=export_data, 
        headers={"Content-Disposition": f"attachment; filename=report_{report_id}.json"}
    )

@router.get("/{report_id}/export/markdown")
async def export_markdown(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Export the report as Markdown."""
    await verify_project_access(project_id, db, current_user)
    report = await ReportService.get_report(db, project_id, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    md_str = ExportService.generate_markdown(report)
    return PlainTextResponse(
        content=md_str, 
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename=report_{report_id}.md"}
    )

@router.get("/{report_id}/export/pdf")
async def export_pdf(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Export the report as a PDF document."""
    await verify_project_access(project_id, db, current_user)
    report = await ReportService.get_report(db, project_id, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    try:
        pdf_bytes = ExportService.generate_pdf(report)
        return Response(
            content=pdf_bytes, 
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=report_{report_id}.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="PDF generation failed")

from app.models.report import ReportShare

@router.get("/{report_id}/share")
async def get_share(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Get the current sharing status and token for a report."""
    await verify_project_access(project_id, db, current_user)
    
    stmt = select(ReportShare).where(ReportShare.report_id == report_id)
    result = await db.execute(stmt)
    share = result.scalars().first()
    
    if not share or not share.enabled:
        return {"enabled": False, "share_url": None}
        
    return {"enabled": True, "share_url": f"/share/{share.share_token}"}

@router.post("/{report_id}/share")
async def enable_share(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Enable sharing for a report and generate a token if needed."""
    await verify_project_access(project_id, db, current_user)
    
    stmt = select(ReportShare).where(ReportShare.report_id == report_id)
    result = await db.execute(stmt)
    share = result.scalars().first()
    
    if share:
        share.enabled = True
    else:
        token = secrets.token_urlsafe(32)
        share = ReportShare(
            report_id=report_id,
            share_token=token,
            enabled=True,
            created_by=current_user.id
        )
        db.add(share)
        
    await db.commit()
    await db.refresh(share)
    
    return {"enabled": True, "share_url": f"/share/{share.share_token}"}

@router.delete("/{report_id}/share")
async def disable_share(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """Disable sharing for a report."""
    await verify_project_access(project_id, db, current_user)
    
    stmt = select(ReportShare).where(ReportShare.report_id == report_id)
    result = await db.execute(stmt)
    share = result.scalars().first()
    
    if share:
        # We can either delete it or set enabled=False
        share.enabled = False
        # Also maybe regenerate token to truly invalidate old links
        share.share_token = secrets.token_urlsafe(32)
        await db.commit()
        
    return {"enabled": False, "share_url": None}

