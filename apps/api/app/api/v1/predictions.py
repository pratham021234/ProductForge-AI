import uuid
from typing import Dict, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.api.dependencies import (
    ProjectAccessContext,
    get_db,
    require_project_read,
    require_project_write,
)
from app.dependencies.rbac import require_admin
from app.models.membership import Membership
from app.services.ml_service import StartupPredictionService
from app.ml.services.training_service import TrainingService

router = APIRouter()


class PredictionGenerateRequest(BaseModel):
    features: Dict[str, Any]


@router.post("/generate", response_model=Dict[str, Any])
async def generate_prediction(
    project_id: uuid.UUID,
    payload: PredictionGenerateRequest,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: AsyncSession = Depends(get_db),
):
    """Generate ML prediction for an authorized project and store it."""
    service = StartupPredictionService(db)
    pred = await service.predict_success(ctx.project.id, payload.features)

    return {
        "success_probability": pred.success_probability,
        "confidence_score": pred.confidence_score,
        "risk_level": pred.risk_level,
        "explanation": pred.prediction_details.get("explanation", ""),
        "model_version": pred.model_version,
    }


@router.get("/{project_id}", response_model=Dict[str, Any])
async def get_prediction(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: AsyncSession = Depends(get_db),
):
    """Retrieve the most recent ML prediction for an authorized project."""
    service = StartupPredictionService(db)
    pred = await service.get_prediction(ctx.project.id)
    return {
        "success_probability": pred.success_probability,
        "confidence_score": pred.confidence_score,
        "risk_level": pred.risk_level,
        "explanation": pred.prediction_details.get("explanation", ""),
        "model_version": pred.model_version,
    }


@router.post("/train", response_model=Dict[str, Any])
async def train_model(
    organization_id: uuid.UUID = Query(...),
    membership: Membership = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Trigger model training (requires organization owner/admin role)."""
    service = TrainingService(db)
    return await service.run_training(model_type="xgboost", auto_activate=False)
