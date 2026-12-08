import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
    require_project_write,
)
from app.models.user import User
from app.modules.prioritization.models import FeaturePrioritization
from app.modules.prioritization.schemas import FeaturePrioritizationResponse, FeaturePrioritizationUpdate
from app.modules.prioritization.service import prioritization_service
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

router = APIRouter(prefix="/prioritization", tags=["Prioritization Engine"])


@router.post("/generate/{project_id}", response_model=List[FeaturePrioritizationResponse])
async def generate_prioritization(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: Session = Depends(get_db),
):
    return await prioritization_service.generate_prioritization(db, ctx.project.id)


@router.get("/{project_id}", response_model=List[FeaturePrioritizationResponse])
def get_prioritization(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: Session = Depends(get_db),
):
    return prioritization_service.get_prioritization(db, ctx.project.id)


@router.post("/recalculate/{project_id}", response_model=List[FeaturePrioritizationResponse])
async def recalculate_prioritization(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: Session = Depends(get_db),
):
    return await prioritization_service.recalculate(db, ctx.project.id)


@router.patch("/{feature_id}", response_model=FeaturePrioritizationResponse)
async def update_feature_priority(
    feature_id: uuid.UUID,
    update_data: FeaturePrioritizationUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    res = await db.execute(select(FeaturePrioritization).filter(FeaturePrioritization.feature_id == feature_id))
    fp = res.scalars().first()
    if not fp:
        raise HTTPException(status_code=404, detail="Feature prioritization not found")
    project = await project_repo.get(db, id=fp.project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Feature prioritization not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=current_user.id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="Feature prioritization not found")
    return await prioritization_service.update_feature_priority_async(db, feature_id, update_data)
