import uuid
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.module5_mvp_scope.schemas import Module5MVPScopeResponse
from app.modules.module5_mvp_scope.service import module5_mvp_scope_service

router = APIRouter(prefix="/projects/{project_id}/module5-mvp-scope", tags=["Module 5 MVP Scope"])

@router.post("/generate")
@router.post("/regenerate")
async def generate_mvp_scope(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await module5_mvp_scope_service.generate_scope(db, project_id)

@router.get("", response_model=Module5MVPScopeResponse)
def get_mvp_scope(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    scope = module5_mvp_scope_service.get_latest_scope(db, project_id)
    if not scope:
        return Response(status_code=404)
    return scope

@router.get("/export")
def export_mvp_scope(
    project_id: uuid.UUID,
    format: str = "json",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    data = module5_mvp_scope_service.export_scope(db, project_id, format)
    
    if format == "markdown":
        return Response(content=data, media_type="text/markdown")
    return data
