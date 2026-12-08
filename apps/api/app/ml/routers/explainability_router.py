import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_db, get_current_active_user
from app.models.user import User
from app.repositories.membership import membership_repo
from app.ml.repositories.prediction import MLPredictionRepository
from app.ml.schemas.explainability import ExplanationResponse, GenerateExplanationRequest
from app.ml.services.explainability_service import ExplainabilityService

router = APIRouter(prefix="/explanations", tags=["ml_explanations"])


async def _authorize_prediction(db: AsyncSession, prediction_id: uuid.UUID, user_id: uuid.UUID):
    pred = await MLPredictionRepository(db).get_prediction(prediction_id)
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=pred.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Prediction not found")
    return pred


@router.get("/{prediction_id}", response_model=ExplanationResponse)
async def get_explanation(
    prediction_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_prediction(db, prediction_id, current_user.id)
    explanation = await ExplainabilityService.get_explanation(db, prediction_id)
    if not explanation:
        raise HTTPException(status_code=404, detail="Explanation not found for this prediction.")
    return explanation


@router.post("/generate", response_model=ExplanationResponse, status_code=status.HTTP_201_CREATED)
async def generate_explanation(
    request: GenerateExplanationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_prediction(db, request.prediction_id, current_user.id)
    return await ExplainabilityService.generate_explanation(db, request)
