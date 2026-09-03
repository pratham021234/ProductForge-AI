import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_db, get_current_user
from app.models.user import User
from app.ml.schemas.explainability import ExplanationResponse, GenerateExplanationRequest
from app.ml.services.explainability_service import ExplainabilityService

router = APIRouter(prefix="/explanations", tags=["ml_explanations"])

@router.get("/{prediction_id}", response_model=ExplanationResponse)
async def get_explanation(
    prediction_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve an existing explanation for a prediction."""
    explanation = await ExplainabilityService.get_explanation(db, prediction_id)
    if not explanation:
        raise HTTPException(status_code=404, detail="Explanation not found for this prediction.")
    return explanation

@router.post("/generate", response_model=ExplanationResponse, status_code=status.HTTP_201_CREATED)
async def generate_explanation(
    request: GenerateExplanationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generates and stores an AI explanation and SHAP values for a given prediction."""
    return await ExplainabilityService.generate_explanation(db, request)
