import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Any, List, Dict
from pydantic import BaseModel

from app.db.session import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.modules.reports.router import verify_project_access
from app.modules.reports.services import ReportService
from app.modules.reports.version_service import ReportVersionService

router = APIRouter(prefix="/projects/{project_id}/reports/{report_id}/versions", tags=["report_versions"])

class VersionResponse(BaseModel):
    id: uuid.UUID
    report_id: uuid.UUID
    version_number: int
    version_label: str | None
    status: str
    change_summary: str | None
    created_at: str
    
    class Config:
        from_attributes = True

@router.get("", response_model=List[VersionResponse])
async def list_versions(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    await verify_project_access(project_id, db, current_user)
    return await ReportVersionService.list_versions(db, report_id)

@router.get("/{version_id}")
async def get_version(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    version_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    await verify_project_access(project_id, db, current_user)
    return await ReportVersionService.get_version(db, version_id)

@router.post("/{version_id}/restore")
async def restore_version(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    version_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    await verify_project_access(project_id, db, current_user)
    report = await ReportService.get_report(db, project_id, report_id)
    new_version = await ReportVersionService.restore_version(db, report, version_id, current_user.id)
    return new_version

class CompareRequest(BaseModel):
    v1_id: uuid.UUID
    v2_id: uuid.UUID

@router.post("/compare")
async def compare_versions(
    project_id: uuid.UUID,
    report_id: uuid.UUID,
    req: CompareRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    await verify_project_access(project_id, db, current_user)
    v1 = await ReportVersionService.get_version(db, req.v1_id)
    v2 = await ReportVersionService.get_version(db, req.v2_id)
    
    if v1.report_id != report_id or v2.report_id != report_id:
        raise HTTPException(status_code=400, detail="Versions do not belong to this report.")
        
    return ReportVersionService.compare_versions(v1, v2)
