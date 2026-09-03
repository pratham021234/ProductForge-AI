import uuid
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.prioritization.schemas import FeaturePrioritizationResponse, FeaturePrioritizationUpdate
from app.modules.prioritization.service import prioritization_service

router = APIRouter(prefix="/prioritization", tags=["Prioritization Engine"])

@router.post("/generate/{project_id}", response_model=List[FeaturePrioritizationResponse])
async def generate_prioritization(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await prioritization_service.generate_prioritization(db, project_id)

@router.get("/{project_id}", response_model=List[FeaturePrioritizationResponse])
def get_prioritization(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return prioritization_service.get_prioritization(db, project_id)

@router.post("/recalculate/{project_id}", response_model=List[FeaturePrioritizationResponse])
async def recalculate_prioritization(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await prioritization_service.recalculate(db, project_id)

@router.patch("/{feature_id}", response_model=FeaturePrioritizationResponse)
def update_feature_priority(
    feature_id: uuid.UUID,
    update_data: FeaturePrioritizationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    return prioritization_service.update_feature_priority(db, feature_id, update_data)
