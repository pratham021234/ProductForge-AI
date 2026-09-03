import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_project_with_access
from app.models.project import Project
from app.modules.module5_reporting.schemas import Module5ReportResponse, Module5ReportExportResponse
from app.modules.module5_reporting.repository import module5_report_repository
from app.modules.module5_reporting.services.generator_service import module5_reporting_service

router = APIRouter(tags=["Module 5: Reporting"])

@router.post("/projects/{project_id}/module5-reports/generate", response_model=Module5ReportResponse)
def generate_founder_report(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    """Generate a compiled Founder Report containing Features, Priorities, MVP Scope, and PRDs."""
    return module5_reporting_service.generate_report(db, project_id)


@router.get("/projects/{project_id}/module5-reports", response_model=List[Module5ReportResponse])
def get_reports(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    """List all reports generated for the project."""
    return module5_report_repository.get_by_project(db, project_id)


@router.post("/projects/{project_id}/module5-reports/{report_id}/export/{format}", response_model=Module5ReportExportResponse)
def export_report(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    format: str, # MD, JSON, PDF
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    """Trigger an export job for the report (e.g. format=PDF, MD, JSON)."""
    if format.upper() not in ["PDF", "MD", "JSON"]:
        raise HTTPException(status_code=400, detail="Invalid format")
    return module5_reporting_service.create_export(db, report_id, format.upper())


@router.get("/projects/{project_id}/module5-reports/exports/{export_id}/download")
def download_export(
    project_id: uuid.UUID,
    export_id: uuid.UUID,
    db: Session = Depends(get_db),
    project: Project = Depends(get_project_with_access)
):
    """Download the generated export file."""
    # We would normally query the export by ID, but since this is simplified,
    # we just assume we have the export file path in the DB.
    # Note: adding a quick query logic here for completeness.
    from app.modules.module5_reporting.models import Module5ReportExport
    export = db.query(Module5ReportExport).filter(Module5ReportExport.id == export_id).first()
    if not export or not export.file_path or export.status != "COMPLETED":
        raise HTTPException(status_code=404, detail="Export not ready or not found")
        
    return FileResponse(path=export.file_path, filename=export.file_path.split("/")[-1])
