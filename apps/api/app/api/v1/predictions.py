import uuid
from typing import Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.deps import get_db, get_current_user
from app.services.ml_service import StartupPredictionService
from app.ml.services.training_service import TrainingService
from app.models.user import User

router = APIRouter()


class PredictionGenerateRequest(BaseModel):
    features: Dict[str, Any]


@router.post("/generate", response_model=Dict[str, Any])
async def generate_prediction(
    project_id: uuid.UUID,
    payload: PredictionGenerateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Generate ML prediction and store it.
    Features should include: validation_score, market_score, competition_score,
    audience_size, feature_count, complexity_score, pricing_score
    """
    service = StartupPredictionService(db)
    pred = await service.predict_success(project_id, payload.features)

    return {
        "success_probability": pred.success_probability,
        "confidence_score": pred.confidence_score,
        "risk_level": pred.risk_level,
        "explanation": pred.prediction_details.get("explanation", ""),
        "model_version": pred.model_version
    }


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_prediction(
    project_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve the most recent ML prediction for a project."""
    service = StartupPredictionService(db)
    pred = await service.get_prediction(project_id)
    return {
        "success_probability": pred.success_probability,
        "confidence_score": pred.confidence_score,
        "risk_level": pred.risk_level,
        "explanation": pred.prediction_details.get("explanation", ""),
        "model_version": pred.model_version,
    }


@router.post("/train", response_model=Dict[str, Any])
async def train_model(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Triggers model training using the deterministic synthetic seed dataset.
    Returns training metrics and the registered model ID.
    """
    service = TrainingService(db)
    result = await service.run_training(model_type="xgboost", auto_activate=False)
    return result
