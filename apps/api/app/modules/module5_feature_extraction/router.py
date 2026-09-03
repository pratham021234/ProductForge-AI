import uuid
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.module5_feature_extraction.schemas import Module5ExtractedFeatureResponse
from app.modules.module5_feature_extraction.service import module5_feature_extraction_service

router = APIRouter(prefix="/projects/{project_id}/module5-features", tags=["Module 5 Feature Extraction"])

@router.post("/generate")
async def generate_module5_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await module5_feature_extraction_service.generate_features(db, project_id, generated_by=current_user.email)

@router.get("", response_model=List[Module5ExtractedFeatureResponse])
def get_module5_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return module5_feature_extraction_service.get_features(db, project_id)

@router.delete("")
def delete_module5_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return module5_feature_extraction_service.delete_features(db, project_id)
