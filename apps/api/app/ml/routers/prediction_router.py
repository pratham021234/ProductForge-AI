from typing import Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_db, get_current_active_user
from app.dependencies.rbac import get_membership
from app.models.user import User
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo
from app.ml.repositories.prediction import MLPredictionRepository
from app.ml.schemas.prediction import (
    PredictionRequest,
    PredictionResponse,
    PredictionHistoryResponse,
    PredictionDetailResponse,
)
from app.ml.services.prediction_service import PredictionService

router = APIRouter(prefix="/predict", tags=["ml_predictions"])


async def _resolve_org_id(
    db: AsyncSession,
    current_user: User,
    organization_id: Optional[uuid.UUID],
    project_id: Optional[uuid.UUID],
) -> uuid.UUID:
    if project_id is not None:
        project = await project_repo.get(db, id=project_id)
        if not project or project.deleted_at is not None:
            raise HTTPException(status_code=404, detail="Project not found")
        membership = await membership_repo.get_by_user_and_org(
            db, user_id=current_user.id, organization_id=project.organization_id
        )
        if not membership:
            raise HTTPException(status_code=404, detail="Project not found")
        return project.organization_id

    if organization_id is not None:
        await get_membership(organization_id=organization_id, current_user=current_user, db=db)
        return organization_id

    memberships = await membership_repo.get_user_organizations(db, user_id=current_user.id)
    if not memberships:
        raise HTTPException(status_code=403, detail="No active organization membership")
    return memberships[0].organization_id


@router.post("", response_model=PredictionResponse)
async def create_prediction(
    request: PredictionRequest,
    organization_id: Optional[uuid.UUID] = Query(default=None),
    project_id: Optional[uuid.UUID] = Query(default=None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _resolve_org_id(db, current_user, organization_id, project_id)
    return await PredictionService.create_prediction(
        db=db,
        request=request,
        organization_id=org_id,
        user_id=current_user.id,
        project_id=project_id,
    )


@router.get("/history", response_model=PredictionHistoryResponse)
async def get_prediction_history(
    organization_id: Optional[uuid.UUID] = Query(default=None),
    project_id: Optional[uuid.UUID] = Query(default=None),
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    org_id = await _resolve_org_id(db, current_user, organization_id, project_id)
    return await PredictionService.get_history(db, org_id, project_id, page, size)


@router.get("/{prediction_id}", response_model=PredictionDetailResponse)
async def get_prediction_detail(
    prediction_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    pred = await MLPredictionRepository(db).get_prediction(prediction_id)
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=current_user.id, organization_id=pred.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Prediction not found")
    return await PredictionService.get_prediction_detail(db, prediction_id, pred.organization_id)
