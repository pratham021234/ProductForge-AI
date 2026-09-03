import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, get_current_active_user, get_project_with_access
from app.models.user import User
from app.models.project import Project
from app.modules.journey_mapping.schemas import UserJourneyMapResponse, JourneyGenerationResponse, JourneyMapSummary
from app.modules.journey_mapping.services import journey_mapping_service

router = APIRouter(prefix="/journey", tags=["Journey Mapping"])

from pydantic import BaseModel
class GenerateRequest(BaseModel):
    project_id: uuid.UUID

@router.post("/generate", response_model=JourneyGenerationResponse)
async def generate_journey(
    request: GenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    try:
        journey = await journey_mapping_service.generate_journey(db, request.project_id)
        return JourneyGenerationResponse(status="success", message="Journey Map generated.", journey=journey)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{project_id}", response_model=UserJourneyMapResponse)
def get_journey(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    journey = journey_mapping_service.get_journey(db, project_id)
    if not journey:
        raise HTTPException(status_code=404, detail="Journey map not found")
    return journey

@router.post("/{project_id}/regenerate", response_model=JourneyGenerationResponse)
async def regenerate_journey(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    try:
        journey = await journey_mapping_service.generate_journey(db, project_id)
        return JourneyGenerationResponse(status="success", message="Journey Map regenerated.", journey=journey)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{project_id}/summary", response_model=JourneyMapSummary)
def get_journey_summary(
    project_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    project: Project = Depends(get_project_with_access)
):
    journey = journey_mapping_service.get_journey(db, project_id)
    if not journey or not journey.summary:
        raise HTTPException(status_code=404, detail="Journey map summary not found")
    return journey.summary
