import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import (
    ProjectAccessContext,
    get_current_active_user,
    get_db,
    require_project_read,
    require_project_write,
)
from app.models.user import User
from app.modules.module5_prd.models import Module5FeaturePRD
from app.modules.module5_prd.schemas import GeneratePRDRequest, Module5FeaturePRDResponse
from app.modules.module5_prd.service import module5_prd_service
from app.repositories.membership import membership_repo
from app.repositories.project import project_repo

router = APIRouter(tags=["Module 5 PRD Generator"])


async def _authorize_m5_prd(db, prd_id: uuid.UUID, user_id: uuid.UUID) -> Module5FeaturePRD:
    res = await db.execute(select(Module5FeaturePRD).filter(Module5FeaturePRD.id == prd_id))
    prd = res.scalars().first()
    if not prd:
        raise HTTPException(status_code=404, detail="PRD not found")
    project = await project_repo.get(db, id=prd.project_id)
    if not project or project.deleted_at is not None:
        raise HTTPException(status_code=404, detail="PRD not found")
    membership = await membership_repo.get_by_user_and_org(
        db, user_id=user_id, organization_id=project.organization_id
    )
    if not membership:
        raise HTTPException(status_code=404, detail="PRD not found")
    return prd


@router.post("/projects/{project_id}/module5-prds/generate", response_model=Module5FeaturePRDResponse)
async def generate_prd(
    project_id: uuid.UUID,
    request: GeneratePRDRequest,
    ctx: ProjectAccessContext = Depends(require_project_write),
    db: Session = Depends(get_db),
):
    return await module5_prd_service.generate_prd(db, ctx.project.id, request)


@router.get("/projects/{project_id}/module5-prds", response_model=List[Module5FeaturePRDResponse])
def get_prds(
    project_id: uuid.UUID,
    ctx: ProjectAccessContext = Depends(require_project_read),
    db: Session = Depends(get_db),
):
    return module5_prd_service.get_all_prds(db, ctx.project.id)


@router.get("/module5-prds/{prd_id}", response_model=Module5FeaturePRDResponse)
async def get_prd(
    prd_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_m5_prd(db, prd_id, current_user.id)
    return module5_prd_service.get_prd(db, prd_id)


@router.post("/module5-prds/{prd_id}/regenerate", response_model=Module5FeaturePRDResponse)
async def regenerate_prd(
    prd_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_m5_prd(db, prd_id, current_user.id)
    return await module5_prd_service.regenerate_prd(db, prd_id)


@router.delete("/module5-prds/{prd_id}")
async def delete_prd(
    prd_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    await _authorize_m5_prd(db, prd_id, current_user.id)
    return module5_prd_service.delete_prd(db, prd_id)
