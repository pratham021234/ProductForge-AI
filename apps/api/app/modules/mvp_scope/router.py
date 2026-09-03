import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.mvp_scope.schemas import MVPScopeResponse, ScopeFeatureDecisionUpdate
from app.modules.mvp_scope.service import mvp_scope_builder_service

router = APIRouter(prefix="/projects/{project_id}/mvp-scope", tags=["MVP Scope Builder"])

@router.post("/generate", response_model=MVPScopeResponse)
async def generate_scope(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await mvp_scope_builder_service.generate_scope(db, project_id)

@router.get("", response_model=MVPScopeResponse)
def get_scope(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return mvp_scope_builder_service.get_scope(db, project_id)

@router.post("/regenerate", response_model=MVPScopeResponse)
async def regenerate_scope(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await mvp_scope_builder_service.generate_scope(db, project_id)

@router.patch("/feature/{feature_id}", response_model=MVPScopeResponse)
def update_feature_decision(
    project_id: uuid.UUID,
    feature_id: uuid.UUID,
    update_data: ScopeFeatureDecisionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return mvp_scope_builder_service.update_feature_decision(db, project_id, feature_id, update_data)
