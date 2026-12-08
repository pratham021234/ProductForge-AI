import uuid
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, Body, Query
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel, Field

from app.api.deps import get_db, get_current_active_user
from app.dependencies.rbac import require_admin
from app.models.membership import Membership
from app.models.user import User
from app.ml.services.training_service import TrainingService
from app.ml.services.model_registry_service import ModelRegistryService
from app.ml.inference.model_loader import model_loader

router = APIRouter()


class TrainRequest(BaseModel):
    model_type: str = Field(default="xgboost", description="'xgboost' or 'logistic'")
    auto_activate: bool = Field(default=False, description="Auto-activate if training succeeds")
    version_name: Optional[str] = Field(default=None, description="Optional custom version tag")


@router.get("/health", response_model=Dict[str, Any])
async def ml_health():
    """ML engine health check — reports active model status."""
    try:
        version = model_loader.get_version()
        loaded = model_loader.is_loaded()
    except Exception:
        version = None
        loaded = False

    return {
        "status": "healthy" if loaded else "no_model_loaded",
        "active_model": version,
        "model_loaded": loaded,
        "model_version": version,
    }


@router.post("/train", response_model=Dict[str, Any])
async def train_model(
    organization_id: uuid.UUID = Query(...),
    payload: TrainRequest = Body(default=TrainRequest()),
    membership: Membership = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Trigger model training (requires organization owner/admin role)."""
    service = TrainingService(db)
    return await service.run_training(
        model_type=payload.model_type,
        version_name=payload.version_name,
        auto_activate=payload.auto_activate,
    )


@router.get("/models", response_model=List[Dict[str, Any]])
async def list_models(
    skip: int = 0,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    service = ModelRegistryService(db)
    return await service.list_models(skip=skip, limit=limit)


@router.get("/models/active", response_model=Dict[str, Any])
async def get_active_model(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    service = ModelRegistryService(db)
    return await service.get_active_model()


@router.get("/models/{model_id}", response_model=Dict[str, Any])
async def get_model(
    model_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    service = ModelRegistryService(db)
    return await service.get_model(model_id)


@router.post("/models/{model_id}/activate", response_model=Dict[str, Any])
async def activate_model(
    model_id: uuid.UUID,
    organization_id: uuid.UUID = Query(...),
    membership: Membership = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    service = ModelRegistryService(db)
    return await service.activate_model(model_id)


@router.post("/models/{model_id}/deactivate", response_model=Dict[str, Any])
async def deactivate_model(
    model_id: uuid.UUID,
    organization_id: uuid.UUID = Query(...),
    membership: Membership = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    service = ModelRegistryService(db)
    return await service.deactivate_model(model_id)
