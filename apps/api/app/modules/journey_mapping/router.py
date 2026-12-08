import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
    require_project_write,
)
from app.models.user import User
from app.modules.journey_mapping.schemas import (
    JourneyGenerationResponse,
    JourneyMapSummary,
    UserJourneyMapResponse,
)
from app.modules.journey_mapping.services import journey_mapping_service
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

router = APIRouter(prefix="/journey", tags=["Journey Mapping"])


class GenerateRequest(BaseModel):
    project_id: uuid.UUID


@router.post("/generate", response_model=JourneyGenerationResponse)
async def generate_journey(
    request: GenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    project = await project_repo.get(db, id=request.project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Project not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=current_user.id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Project not found")
    try:
        journey = await journey_mapping_service.generate_journey(db, project.id)
        return JourneyGenerationResponse(status="success", message="Journey Map generated.", journey=journey)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{project_id}", response_model=UserJourneyMapResponse)
def get_journey(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: Session = Depends(get_db),
):
    journey = journey_mapping_service.get_journey(db, ctx.project.id)
    if not journey:
        raise HTTPException(status_code=404, detail="Journey map not found")
    return journey


@router.post("/{project_id}/regenerate", response_model=JourneyGenerationResponse)
async def regenerate_journey(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: Session = Depends(get_db),
):
    try:
        journey = await journey_mapping_service.generate_journey(db, ctx.project.id)
        return JourneyGenerationResponse(status="success", message="Journey Map regenerated.", journey=journey)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{project_id}/summary", response_model=JourneyMapSummary)
def get_journey_summary(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: Session = Depends(get_db),
):
    journey = journey_mapping_service.get_journey(db, ctx.project.id)
    if not journey or not journey.summary:
        raise HTTPException(status_code=404, detail="Journey map summary not found")
    return journey.summary
