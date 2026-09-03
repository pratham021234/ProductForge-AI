import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.module5_mvp.schemas import Module5MVPPlanResponse, Module5MVPPlanUpdate
from app.modules.module5_mvp.service import module5_mvp_service

router = APIRouter(prefix="/projects/{project_id}/module5-mvp", tags=["Module 5 MVP Foundation"])

@router.post("/generate", response_model=Module5MVPPlanResponse)
def generate_module5_mvp(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return module5_mvp_service.generate_mvp_plan(db, project_id)

@router.get("", response_model=Module5MVPPlanResponse)
def get_module5_mvp(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return module5_mvp_service.get_mvp_plan(db, project_id)

@router.put("", response_model=Module5MVPPlanResponse)
def update_module5_mvp(
    project_id: uuid.UUID,
    update_data: Module5MVPPlanUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return module5_mvp_service.update_mvp_plan(db, project_id, update_data)
