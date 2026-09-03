import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.feature_extraction.schemas import FeatureExtractionResponse, FeatureGenerationResponse
from app.modules.feature_extraction.services import feature_extraction_service

router = APIRouter(prefix="/projects/{project_id}/features", tags=["Feature Extraction Agent"])

@router.post("/generate", response_model=FeatureExtractionResponse)
async def generate_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await feature_extraction_service.generate_features(db, project_id, current_user.id)

@router.get("", response_model=FeatureExtractionResponse)
def get_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return feature_extraction_service.get_features(db, project_id)

@router.post("/regenerate", response_model=FeatureExtractionResponse)
async def regenerate_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return await feature_extraction_service.regenerate_features(db, project_id, current_user.id)

@router.delete("")
def delete_features(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    return feature_extraction_service.delete_features(db, project_id)
