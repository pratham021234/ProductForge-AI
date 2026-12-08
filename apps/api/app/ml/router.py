from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_active_user
from app.models.user import User
from app.ml.schemas.model import MLModelResponse
from app.ml.repositories.model import MLModelRepository
from app.ml.routers.dataset_router import router as dataset_router
from app.ml.routers.prediction_router import router as prediction_router
from app.ml.routers.explainability_router import router as explainability_router
from app.ml.routers.integration_router import router as integration_router
from app.ml.routers.ml_router import router as ml_management_router

router = APIRouter(prefix="/ml", tags=["machine_learning"])

# Include routers (explainability_router already declares prefix="/explanations")
router.include_router(dataset_router)
router.include_router(prediction_router, tags=["ml-predictions"])
router.include_router(explainability_router, tags=["ml-explanations"])
router.include_router(explainability_router, prefix="/explanations", include_in_schema=False)
router.include_router(integration_router, tags=["ml-integration"])
router.include_router(ml_management_router, tags=["ml-management"])


@router.get("/models/list", response_model=List[MLModelResponse])
async def list_models_legacy(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List registered machine learning models (legacy endpoint)."""
    repository = MLModelRepository(db)
    models = await repository.get_multi(skip=skip, limit=limit)
    return [MLModelResponse.model_validate(m) for m in models]


@router.get("/models/detail/{model_id}", response_model=MLModelResponse)
async def get_model_legacy(
    model_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve details for a specific machine learning model (legacy endpoint)."""
    repository = MLModelRepository(db)
    model = await repository.get(model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")
    return MLModelResponse.model_validate(model)
