from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
import uuid

from app.api.dependencies import get_db, get_current_user
from app.models.user import User
from app.ml.schemas.prediction import (
    PredictionRequest, 
    PredictionResponse, 
    PredictionHistoryResponse,
    PredictionDetailResponse
)
from app.ml.services.prediction_service import PredictionService

router = APIRouter(prefix="/predict", tags=["ml_predictions"])

@router.post("", response_model=PredictionResponse)
async def create_prediction(
    request: PredictionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generates a startup success prediction."""
    # current_user.memberships typically contains org mappings, assuming first for simplicity in this task
    org_id = current_user.memberships[0].organization_id if current_user.memberships else uuid.uuid4()
    
    return await PredictionService.create_prediction(
        db=db,
        request=request,
        organization_id=org_id,
        user_id=current_user.id,
        project_id=None # Optional for now
    )

@router.get("/history", response_model=PredictionHistoryResponse)
async def get_prediction_history(
    project_id: uuid.UUID = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns paginated prediction history for the current organization or project."""
    org_id = current_user.memberships[0].organization_id if current_user.memberships else uuid.uuid4()
    return await PredictionService.get_history(db, org_id, project_id, page, size)

@router.get("/{prediction_id}", response_model=PredictionDetailResponse)
async def get_prediction_detail(
    prediction_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Returns detailed view of a specific prediction."""
    org_id = current_user.memberships[0].organization_id if current_user.memberships else uuid.uuid4()
    return await PredictionService.get_prediction_detail(db, prediction_id, org_id)
